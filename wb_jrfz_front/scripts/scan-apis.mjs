import fg from 'fast-glob';
import fs from 'fs-extra';
import path from 'node:path';
import url from 'node:url';
import { fileURLToPath } from 'node:url';
import { parse } from '@babel/parser';
import traverse from '@babel/traverse';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const EXCLUDES = [
  '**/node_modules/**',
  '**/dist/**',
  '**/build/**',
  '**/.next/**',
  '**/.nuxt/**',
  '**/coverage/**',
  '**/.output/**',
  '**/.turbo/**',
];
const CODE_GLOBS = [
  '**/*.{js,jsx,ts,tsx,vue,svelte}',
  '!**/*.d.ts',
  ...EXCLUDES.map(e => '!' + e),
];

const KNOWN_CLIENTS = new Set(['fetch', 'request', 'axios', 'ky', '@umijs/max']);
const AXIOS_METHODS = new Set(['get','post','put','delete','patch','head','options']);
const NOW = new Date().toISOString();

function parseCode(text, filename) {
  return parse(text, {
    sourceType: 'unambiguous',
    sourceFilename: filename,
    allowReturnOutsideFunction: true,
    plugins: [
      'jsx',
      'typescript',
      'classProperties',
      'classPrivateProperties',
      'classPrivateMethods',
      'decorators-legacy',
      'dynamicImport',
      'optionalChaining',
      'nullishCoalescingOperator',
      'objectRestSpread',
      'topLevelAwait',
    ],
  });
}

function fromTemplate(tpl) {
  const parts = [];
  const placeholders = [];
  tpl.quasis.forEach((q, i) => {
    parts.push(q.value.cooked ?? q.value.raw ?? '');
    if (i < tpl.expressions.length) {
      const expr = tpl.expressions[i];
      let name = '?';
      if (expr.type === 'Identifier') name = expr.name;
      else if (expr.type === 'MemberExpression' && expr.property?.type === 'Identifier') {
        name = expr.property.name;
      }
      placeholders.push(name);
      parts.push(`\${${name}}`);
    }
  });
  return { text: parts.join(''), dynamic: placeholders.length > 0, placeholders };
}

function getString(node) {
  if (!node) return null;
  if (node.type === 'StringLiteral') return { text: node.value, dynamic: false, placeholders: [] };
  if (node.type === 'TemplateLiteral') return fromTemplate(node);
  if (node.type === 'BinaryExpression' && node.operator === '+') {
    const left = getString(node.left);
    const right = getString(node.right);
    if (left || right) {
      return {
        text: (left?.text ?? (left ? '' : '${?}')) + (right?.text ?? (right ? '' : '${?}')),
        dynamic: (left?.dynamic || !left) || (right?.dynamic || !right),
        placeholders: [...(left?.placeholders ?? (left ? [] : ['?'])), ...(right?.placeholders ?? (right ? [] : ['?']))],
      };
    }
  }
  return null;
}

function getLiteralUpper(node) {
  const s = getString(node);
  return s ? s.text.toUpperCase() : null;
}

function getObjectKeys(node) {
  if (!node || node.type !== 'ObjectExpression') return null;
  const keys = [];
  for (const prop of node.properties) {
    if (prop.type !== 'ObjectProperty') continue;
    const k = prop.key;
    if (k.type === 'Identifier') keys.push(k.name);
    if (k.type === 'StringLiteral') keys.push(k.value);
  }
  return keys;
}

function getObjectShape(node) {
  if (!node || node.type !== 'ObjectExpression') return null;
  const shape = {};
  for (const prop of node.properties) {
    if (prop.type !== 'ObjectProperty') continue;
    const key = prop.key.type === 'Identifier' ? prop.key.name : prop.key.type === 'StringLiteral' ? prop.key.value : null;
    if (!key) continue;
    const val = prop.value;
    if (val.type === 'ObjectExpression') {
      shape[key] = { type: 'object', keys: getObjectKeys(val) ?? [] };
    } else if (val.type === 'ArrayExpression') {
      shape[key] = { type: 'array' };
    } else if (val.type === 'StringLiteral') {
      shape[key] = { type: 'string' };
    } else if (val.type === 'NumericLiteral') {
      shape[key] = { type: 'number' };
    } else if (val.type === 'BooleanLiteral') {
      shape[key] = { type: 'boolean' };
    } else {
      shape[key] = { type: 'unknown' };
    }
  }
  return shape;
}

function extractJSONShapeFromBody(node) {
  // body: JSON.stringify({ ... }) 或 直接对象字面量
  if (!node) return null;
  if (node.type === 'CallExpression'
      && node.callee.type === 'MemberExpression'
      && node.callee.object.type === 'Identifier'
      && node.callee.object.name === 'JSON'
      && node.callee.property.type === 'Identifier'
      && node.callee.property.name === 'stringify'
      && node.arguments[0]) {
    return getObjectShape(node.arguments[0]);
  }
  if (node.type === 'ObjectExpression') {
    return getObjectShape(node);
  }
  return null;
}

function parseQueryFromUrlText(text) {
  const idx = text.indexOf('?');
  if (idx === -1) return [];
  const query = text.slice(idx + 1);
  return query.split('&').map(p => p.split('=')[0]).filter(Boolean);
}

function uniq(arr) {
  return Array.from(new Set(arr));
}

function pushEndpoint(list, item) {
  const key = `${item.method} ${item.url}`;
  if (!pushEndpoint._seen) pushEndpoint._seen = new Map();
  const seen = pushEndpoint._seen;
  if (seen.has(key)) {
    const existing = seen.get(key);
    existing.files.push(...item.files);
    existing.queryParams = uniq([...(existing.queryParams||[]), ...(item.queryParams||[])]);
    existing.pathParams = uniq([...(existing.pathParams||[]), ...(item.pathParams||[])]);
    existing.headersKeys = uniq([...(existing.headersKeys||[]), ...(item.headersKeys||[])]);
    // Merge body keys shallowly
    if (item.bodyShape) existing.bodyShape = existing.bodyShape || item.bodyShape;
    return;
  }
  seen.set(key, item);
  list.push(item);
}

function pathParamsFromUrlText(text, placeholders) {
  // 从 /users/${id}/orders/${orderId} 提取 ['id','orderId']
  const keys = [];
  if (placeholders && placeholders.length) {
    keys.push(...placeholders.filter(Boolean));
  }
  // 也处理 :id 风格（若前端用这种定义）
  const rx = /\/:([A-Za-z0-9_]+)/g;
  let m;
  while ((m = rx.exec(text)) !== null) keys.push(m[1]);
  return uniq(keys);
}

function handleFetch(call, state) {
  const { file } = state;
  const args = call.arguments;
  if (args.length === 0) return;
  const urlStr = getString(args[0]);
  if (!urlStr) return;

  let method = 'GET';
  let queryParams = parseQueryFromUrlText(urlStr.text);
  let headersKeys = [];
  let bodyShape = null;

  if (args[1] && args[1].type === 'ObjectExpression') {
    for (const prop of args[1].properties) {
      if (prop.type !== 'ObjectProperty') continue;
      const k = prop.key.type === 'Identifier' ? prop.key.name : prop.key.type === 'StringLiteral' ? prop.key.value : null;
      if (!k) continue;
      if (k === 'method') {
        const m = getLiteralUpper(prop.value);
        if (m) method = m;
      } else if (k === 'headers') {
        headersKeys = getObjectKeys(prop.value) ?? headersKeys;
      } else if (k === 'body') {
        bodyShape = extractJSONShapeFromBody(prop.value);
      }
    }
  }

  const item = {
    method,
    url: urlStr.text,
    dynamicUrl: urlStr.dynamic,
    pathParams: pathParamsFromUrlText(urlStr.text, urlStr.placeholders),
    queryParams: uniq(queryParams),
    headersKeys: headersKeys ?? [],
    bodyShape: bodyShape ?? null,
    client: 'fetch',
    files: [{ file, line: call.loc?.start.line ?? null }],
  };
  return item;
}

function handleAxios(call, state) {
  const { file } = state;

  // axios.get/post(...)
  if (call.callee.type === 'MemberExpression'
      && call.callee.object.type === 'Identifier'
      && call.callee.object.name === 'axios'
      && call.callee.property.type === 'Identifier'
      && AXIOS_METHODS.has(call.callee.property.name)) {

    const method = call.callee.property.name.toUpperCase();
    const [urlArg, dataArg, configArg] = call.arguments;
    const urlStr = getString(urlArg);
    if (!urlStr) return;

    let paramsKeys = [];
    let headersKeys = [];
    let bodyShape = null;

    // dataArg 是 body（除了 get/head/delete 通常不用 body）
    if (dataArg) {
      bodyShape = extractJSONShapeFromBody(dataArg) ?? bodyShape;
    }

    // configArg 里可能有 params / headers
    const cfg = configArg && configArg.type === 'ObjectExpression' ? configArg : (call.arguments.find(a => a?.type === 'ObjectExpression') || null);
    if (cfg) {
      for (const prop of cfg.properties ?? []) {
        if (prop.type !== 'ObjectProperty') continue;
        const k = prop.key.type === 'Identifier' ? prop.key.name : prop.key.type === 'StringLiteral' ? prop.key.value : null;
        if (!k) continue;
        if (k === 'params') paramsKeys = getObjectKeys(prop.value) ?? paramsKeys;
        if (k === 'headers') headersKeys = getObjectKeys(prop.value) ?? headersKeys;
        if (k === 'data' && !bodyShape) bodyShape = extractJSONShapeFromBody(prop.value);
      }
    }

    const item = {
      method,
      url: urlStr.text,
      dynamicUrl: urlStr.dynamic,
      pathParams: pathParamsFromUrlText(urlStr.text, urlStr.placeholders),
      queryParams: uniq([...parseQueryFromUrlText(urlStr.text), ...(paramsKeys || [])]),
      headersKeys: headersKeys ?? [],
      bodyShape: bodyShape ?? null,
      client: 'axios',
      files: [{ file, line: call.loc?.start.line ?? null }],
    };
    return item;
  }

  // axios({ method, url, data, params, headers })
  if ((call.callee.type === 'Identifier' && call.callee.name === 'axios')
      || (call.callee.type === 'MemberExpression'
          && call.callee.object.type === 'Identifier'
          && call.callee.object.name === 'axios'
          && call.callee.property.type === 'Identifier'
          && call.callee.property.name === 'request')) {
    const arg0 = call.arguments[0];
    if (arg0?.type !== 'ObjectExpression') return;
    let method = 'GET';
    let urlStr = null;
    let paramsKeys = [];
    let headersKeys = [];
    let bodyShape = null;

    for (const prop of arg0.properties) {
      if (prop.type !== 'ObjectProperty') continue;
      const key = prop.key.type === 'Identifier' ? prop.key.name : prop.key.type === 'StringLiteral' ? prop.key.value : null;
      if (!key) continue;
      if (key === 'method') {
        const m = getLiteralUpper(prop.value);
        if (m) method = m;
      } else if (key === 'url') {
        urlStr = getString(prop.value);
      } else if (key === 'params') {
        paramsKeys = getObjectKeys(prop.value) ?? paramsKeys;
      } else if (key === 'headers') {
        headersKeys = getObjectKeys(prop.value) ?? headersKeys;
      } else if (key === 'data') {
        bodyShape = extractJSONShapeFromBody(prop.value) ?? bodyShape;
      }
    }
    if (!urlStr) return;

    const item = {
      method,
      url: urlStr.text,
      dynamicUrl: urlStr.dynamic,
      pathParams: pathParamsFromUrlText(urlStr.text, urlStr.placeholders),
      queryParams: uniq([...parseQueryFromUrlText(urlStr.text), ...(paramsKeys || [])]),
      headersKeys: headersKeys ?? [],
      bodyShape: bodyShape ?? null,
      client: 'axios',
      files: [{ file, line: call.loc?.start.line ?? null }],
    };
    return item;
  }
  return null;
}

function handleGenericRequest(call, state) {
  // 处理类似 request(url, { method, params, data, headers })
  if (call.callee.type !== 'Identifier') return null;
  const name = call.callee.name;
  if (!['request', 'http', 'api', 'client'].includes(name)) return null;

  const { file } = state;
  const [urlArg, optArg] = call.arguments;
  const urlStr = getString(urlArg);
  if (!urlStr) return null;

  let method = 'GET';
  let paramsKeys = [];
  let headersKeys = [];
  let bodyShape = null;

  if (optArg?.type === 'ObjectExpression') {
    for (const prop of optArg.properties) {
      if (prop.type !== 'ObjectProperty') continue;
      const k = prop.key.type === 'Identifier' ? prop.key.name : prop.key.type === 'StringLiteral' ? prop.key.value : null;
      if (!k) continue;
      if (k === 'method') {
        const m = getLiteralUpper(prop.value);
        if (m) method = m;
      } else if (k === 'params') {
        paramsKeys = getObjectKeys(prop.value) ?? paramsKeys;
      } else if (k === 'headers') {
        headersKeys = getObjectKeys(prop.value) ?? headersKeys;
      } else if (k === 'data' || k === 'body' || k === 'json') {
        bodyShape = extractJSONShapeFromBody(prop.value) ?? bodyShape;
      }
    }
  }

  const item = {
    method,
    url: urlStr.text,
    dynamicUrl: urlStr.dynamic,
    pathParams: pathParamsFromUrlText(urlStr.text, urlStr.placeholders),
    queryParams: uniq([...parseQueryFromUrlText(urlStr.text), ...(paramsKeys || [])]),
    headersKeys: headersKeys ?? [],
    bodyShape: bodyShape ?? null,
    client: name,
    files: [{ file, line: call.loc?.start.line ?? null }],
  };
  return item;
}

function handleUmiRequest(call, state) {
  // 处理 @umijs/max 中的 request 函数调用
  // request<ApiResponse<LoginData>>(API_CONFIG.ENDPOINTS.AUTH.LOGIN, { method: 'POST', ... })
  if (call.callee.type !== 'Identifier' || call.callee.name !== 'request') return null;
  
  const { file } = state;
  const [urlArg, optArg] = call.arguments;
  if (!urlArg) return null;
  
  // 获取URL
  let urlStr = null;
  if (urlArg.type === 'Identifier') {
    // 如果是变量，尝试获取其值（简单处理）
    urlStr = { text: urlArg.name, dynamic: true, placeholders: [] };
  } else if (urlArg.type === 'MemberExpression') {
    // 处理成员表达式，如 API_CONFIG.ENDPOINTS.AUTH.LOGIN
    let expr = urlArg;
    const parts = [];
    while (expr) {
      if (expr.property && expr.property.type === 'Identifier') {
        parts.unshift(expr.property.name);
      }
      if (expr.object && expr.object.type === 'Identifier') {
        parts.unshift(expr.object.name);
        break;
      } else if (expr.object && expr.object.type === 'MemberExpression') {
        expr = expr.object;
      } else {
        break;
      }
    }
    urlStr = { text: parts.join('.'), dynamic: true, placeholders: [] };
  } else if (urlArg.type === 'TemplateLiteral') {
    // 处理模板字符串
    urlStr = getString(urlArg);
  } else {
    urlStr = getString(urlArg);
  }
  
  if (!urlStr) return null;

  let method = 'GET';
  let headersKeys = [];
  let bodyShape = null;
  let queryParams = [];

  // 处理选项参数
  if (optArg?.type === 'ObjectExpression') {
    for (const prop of optArg.properties) {
      if (prop.type !== 'ObjectProperty') continue;
      const k = prop.key.type === 'Identifier' ? prop.key.name : prop.key.type === 'StringLiteral' ? prop.key.value : null;
      if (!k) continue;
      
      if (k === 'method') {
        const m = getLiteralUpper(prop.value);
        if (m) method = m;
      } else if (k === 'headers') {
        headersKeys = getObjectKeys(prop.value) ?? headersKeys;
      } else if (k === 'data') {
        bodyShape = extractJSONShapeFromBody(prop.value) ?? bodyShape;
      } else if (k === 'params') {
        // 处理查询参数
        const paramsKeys = getObjectKeys(prop.value) ?? [];
        queryParams = uniq([...queryParams, ...paramsKeys]);
      }
    }
  }

  const item = {
    method,
    url: urlStr.text,
    dynamicUrl: urlStr.dynamic,
    pathParams: [], // 对于变量URL，我们无法确定路径参数
    queryParams: uniq(queryParams),
    headersKeys: headersKeys ?? [],
    bodyShape: bodyShape ?? null,
    client: '@umijs/max',
    files: [{ file, line: call.loc?.start.line ?? null }],
  };
  return item;
}

// 新增函数：处理 import { request } from '@umijs/max' 的调用
function handleUmiMaxRequest(call, state) {
  // 处理 @umijs/max 中的 request 函数调用
  if (call.callee.type !== 'Identifier' || call.callee.name !== 'request') return null;
  
  const { file } = state;
  const [urlArg, optArg] = call.arguments;
  if (!urlArg) return null;
  
  // 获取URL
  let urlStr = null;
  if (urlArg.type === 'Identifier') {
    // 如果是变量，尝试获取其值（简单处理）
    urlStr = { text: urlArg.name, dynamic: true, placeholders: [] };
  } else if (urlArg.type === 'MemberExpression') {
    // 处理成员表达式，如 API_CONFIG.ENDPOINTS.AUTH.LOGIN
    let expr = urlArg;
    const parts = [];
    while (expr) {
      if (expr.property && expr.property.type === 'Identifier') {
        parts.unshift(expr.property.name);
      }
      if (expr.object && expr.object.type === 'Identifier') {
        parts.unshift(expr.object.name);
        break;
      } else if (expr.object && expr.object.type === 'MemberExpression') {
        expr = expr.object;
      } else {
        break;
      }
    }
    urlStr = { text: parts.join('.'), dynamic: true, placeholders: [] };
  } else if (urlArg.type === 'TemplateLiteral') {
    // 处理模板字符串
    urlStr = getString(urlArg);
  } else {
    urlStr = getString(urlArg);
  }
  
  if (!urlStr) return null;

  let method = 'GET';
  let headersKeys = [];
  let bodyShape = null;
  let queryParams = [];

  // 处理选项参数
  if (optArg?.type === 'ObjectExpression') {
    for (const prop of optArg.properties) {
      if (prop.type !== 'ObjectProperty') continue;
      const k = prop.key.type === 'Identifier' ? prop.key.name : prop.key.type === 'StringLiteral' ? prop.key.value : null;
      if (!k) continue;
      
      if (k === 'method') {
        const m = getLiteralUpper(prop.value);
        if (m) method = m;
      } else if (k === 'headers') {
        headersKeys = getObjectKeys(prop.value) ?? headersKeys;
      } else if (k === 'data') {
        bodyShape = extractJSONShapeFromBody(prop.value) ?? bodyShape;
      } else if (k === 'params') {
        // 处理查询参数
        const paramsKeys = getObjectKeys(prop.value) ?? [];
        queryParams = uniq([...queryParams, ...paramsKeys]);
      }
    }
  }

  const item = {
    method,
    url: urlStr.text,
    dynamicUrl: urlStr.dynamic,
    pathParams: [], // 对于变量URL，我们无法确定路径参数
    queryParams: uniq(queryParams),
    headersKeys: headersKeys ?? [],
    bodyShape: bodyShape ?? null,
    client: '@umijs/max',
    files: [{ file, line: call.loc?.start.line ?? null }],
  };
  return item;
}

async function scanFile(abs) {
  const rel = path.relative(ROOT, abs);
  const text = await fs.readFile(abs, 'utf8');
  // 对于 .vue/.svelte 简单抽取 <script> 内容
  let code = text;
  if (rel.endsWith('.vue')) {
    const m = text.match(/<script[^>]*>([\s\S]*?)<\/script>/i);
    if (m) code = m[1];
  }
  if (rel.endsWith('.svelte')) {
    const m = text.match(/<script[^>]*>([\s\S]*?)<\/script>/i);
    if (m) code = m[1];
  }

  let ast;
  try {
    ast = parseCode(code, rel);
  } catch (e) {
    return [];
  }
  const endpoints = [];
  traverse(ast, {
    CallExpression(pathNode) {
      const node = pathNode.node;
      let item = null;

      // fetch(...)
      if (node.callee.type === 'Identifier' && node.callee.name === 'fetch') {
        item = handleFetch(node, { file: rel });
      }

      // axios...
      if (!item && (
        (node.callee.type === 'MemberExpression' && node.callee.object.type === 'Identifier' && node.callee.object.name === 'axios') ||
        (node.callee.type === 'Identifier' && node.callee.name === 'axios')
      )) {
        item = handleAxios(node, { file: rel });
      }

      // request/url, 自定义封装
      if (!item) {
        item = handleGenericRequest(node, { file: rel });
      }
      
      // 处理 @umijs/max 中的 request 函数
      if (!item) {
        item = handleUmiMaxRequest(node, { file: rel });
      }

      if (item) {
        pushEndpoint(endpoints, item);
      }
    }
  });

  return endpoints;
}

function toPostmanCollection(endpoints) {
  const collection = {
    info: {
      name: 'Extracted APIs',
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
      _postman_id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    },
    item: endpoints.map(ep => ({
      name: `${ep.method} ${ep.url}`,
      request: {
        method: ep.method,
        header: (ep.headersKeys || []).map(k => ({ key: k, value: '', type: 'text' })),
        url: {
          raw: ep.url,
          host: ['{{base}}'],
          path: ep.url.replace(/^https?:\/\/[^/]+/, '').split('?')[0].split('/').filter(Boolean),
          query: (ep.queryParams || []).map(k => ({ key: k, value: '' })),
        },
        body: ep.bodyShape ? {
          mode: 'raw',
          raw: JSON.stringify(Object.fromEntries(Object.keys(ep.bodyShape).map(k => [k, ''])), null, 2),
          options: { raw: { language: 'json' } }
        } : undefined
      },
      response: [],
    })),
    variable: [{ key: 'base', value: '' }],
  };
  return collection;
}

async function main() {
  const files = await fg(CODE_GLOBS, { cwd: ROOT, dot: true });
  const all = [];
  for (const rel of files) {
    const abs = path.join(ROOT, rel);
    try {
      const eps = await scanFile(abs);
      for (const e of eps) pushEndpoint(all, e);
    } catch {}
  }

  // 去重合并
  const dedup = [];
  const seen = new Map();
  for (const ep of all) {
    const key = `${ep.method} ${ep.url}`;
    if (!seen.has(key)) {
      seen.set(key, ep);
      dedup.push(ep);
    } else {
      const exist = seen.get(key);
      exist.files.push(...ep.files);
      exist.queryParams = uniq([...(exist.queryParams||[]), ...(ep.queryParams||[])]);
      exist.pathParams = uniq([...(exist.pathParams||[]), ...(ep.pathParams||[])]);
      exist.headersKeys = uniq([...(exist.headersKeys||[]), ...(ep.headersKeys||[])]);
      if (!exist.bodyShape && ep.bodyShape) exist.bodyShape = ep.bodyShape;
    }
  }

  // 输出
  const outDir = path.join(ROOT, 'api-scan-out');
  await fs.emptyDir(outDir);

  const endpointsJson = {
    generatedAt: NOW,
    projectRoot: ROOT,
    total: dedup.length,
    endpoints: dedup
  };
  await fs.writeJson(path.join(outDir, 'api-endpoints.json'), endpointsJson, { spaces: 2 });

  const postman = toPostmanCollection(dedup);
  await fs.writeJson(path.join(outDir, 'postman.collection.json'), postman, { spaces: 2 });

  // 也产出一个 CSV 方便肉眼看
  const csvLines = [
    'method,url,dynamicUrl,pathParams,queryParams,headersKeys,files,client'
  ];
  for (const ep of dedup) {
    const esc = s => `"${String(s ?? '').replace(/"/g, '""')}"`;
    csvLines.push([
      ep.method,
      ep.url,
      ep.dynamicUrl,
      (ep.pathParams || []).join('|'),
      (ep.queryParams || []).join('|'),
      (ep.headersKeys || []).join('|'),
      (ep.files || []).map(f => `${f.file}:${f.line ?? ''}`).join('|'),
      ep.client
    ].map(esc).join(','));
  }
  await fs.outputFile(path.join(outDir, 'api-endpoints.csv'), csvLines.join('\n'));

  console.log(`APIs found: ${dedup.length}`);
  console.log(`- ${path.relative(ROOT, path.join(outDir, 'api-endpoints.json'))}`);
  console.log(`- ${path.relative(ROOT, path.join(outDir, 'postman.collection.json'))}`);
  console.log(`- ${path.relative(ROOT, path.join(outDir, 'api-endpoints.csv'))}`);
}

main().catch(e => { console.error(e); process.exit(1); });
