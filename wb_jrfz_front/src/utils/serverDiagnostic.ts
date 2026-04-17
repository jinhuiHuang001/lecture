// 服务器诊断工具
export const diagnoseServerConnection = async () => {
  const serverUrl = 'http://47.99.222.139:8081/';
  const results: any[] = [];
  
  console.group('🔍 服务器连接诊断');
  
  // 1. 测试基础TCP连接
  try {
    console.log('1. 测试基础连接...');
    const response = await fetch(serverUrl, { 
      method: 'HEAD', 
      mode: 'no-cors',
      signal: AbortSignal.timeout(5000)
    });
    results.push({ test: '基础连接', status: 'success', message: '服务器可达' });
    console.log('✅ 基础连接: 成功');
  } catch (error: any) {
    results.push({ test: '基础连接', status: 'error', message: error.message });
    console.log('❌ 基础连接: 失败 -', error.message);
  }
  
  // 2. 测试端口连通性
  try {
    console.log('2. 测试端口8080连通性...');
    const img = new Image();
    const testPromise = new Promise((resolve, reject) => {
      img.onload = () => resolve('success');
      img.onerror = () => reject(new Error('端口不可达'));
      img.src = `${serverUrl}/favicon.ico?t=${Date.now()}`;
      setTimeout(() => reject(new Error('连接超时')), 5000);
    });
    
    await testPromise;
    results.push({ test: '端口连通性', status: 'success', message: '端口8080可访问' });
    console.log('✅ 端口连通性: 成功');
  } catch (error: any) {
    results.push({ test: '端口连通性', status: 'error', message: error.message });
    console.log('❌ 端口连通性: 失败 -', error.message);
  }
  
  // 3. 测试API端点
  try {
    console.log('3. 测试API端点...');
    const response = await fetch(`${serverUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'test', password: 'test' }),
      signal: AbortSignal.timeout(10000)
    });
    
    results.push({ 
      test: 'API端点', 
      status: response.ok ? 'success' : 'warning', 
      message: `HTTP ${response.status} - ${response.statusText}` 
    });
    console.log('✅ API端点: 响应状态', response.status);
  } catch (error: any) {
    results.push({ test: 'API端点', status: 'error', message: error.message });
    console.log('❌ API端点: 失败 -', error.message);
  }
  
  // 4. 测试CORS
  try {
    console.log('4. 测试CORS设置...');
    const response = await fetch(`${serverUrl}/api/auth/login`, {
      method: 'OPTIONS',
      signal: AbortSignal.timeout(5000)
    });
    
    const corsHeaders = response.headers.get('Access-Control-Allow-Origin');
    results.push({ 
      test: 'CORS设置', 
      status: corsHeaders ? 'success' : 'warning', 
      message: corsHeaders ? `允许来源: ${corsHeaders}` : '未配置CORS' 
    });
    console.log('✅ CORS设置:', corsHeaders || '未配置');
  } catch (error: any) {
    results.push({ test: 'CORS设置', status: 'error', message: error.message });
    console.log('❌ CORS设置: 失败 -', error.message);
  }
  
  console.groupEnd();
  return results;
};

// 检查后端服务状态
export const checkBackendStatus = async () => {
  console.group('🖥️ 后端服务状态检查');
  
  try {
    // 尝试多种方式检查服务器状态
    const checks = [
      { name: '主页', url: 'http://47.99.222.139:8081/' },
      { name: '健康检查', url: 'http://47.99.222.139:8081//health' },
      { name: 'API文档', url: 'http://47.99.222.139:8081//swagger-ui.html' },
      { name: '登录接口', url: 'http://47.99.222.139:8081//api/auth/login' }
    ];
    
    for (const check of checks) {
      try {
        const response = await fetch(check.url, { 
          method: 'HEAD', 
          mode: 'no-cors',
          signal: AbortSignal.timeout(3000)
        });
        console.log(`✅ ${check.name}: 可访问`);
      } catch (error) {
        console.log(`❌ ${check.name}: 不可访问`);
      }
    }
  } catch (error) {
    console.error('服务状态检查失败:', error);
  }
  
  console.groupEnd();
};

// 提供解决建议
export const getSolutionSuggestions = () => {
  return [
    {
      title: '检查后端服务',
      description: '确保后端服务正在运行',
      actions: [
        '登录到服务器 43.249.207.228',
        '检查Java/Node.js进程是否运行',
        '检查8080端口是否被占用',
        '查看服务日志是否有错误'
      ]
    },
    {
      title: '检查防火墙设置',
      description: '确保8080端口对外开放',
      actions: [
        '检查服务器防火墙规则',
        '确保8080端口入站规则已开启',
        '检查云服务商安全组设置',
        '尝试telnet 43.249.207.228 8080测试连通性'
      ]
    },
    {
      title: '检查CORS配置',
      description: '确保后端正确配置跨域',
      actions: [
        '检查后端CORS配置',
        '确保允许前端域名访问',
        '检查预检请求OPTIONS方法'
      ]
    },
    {
      title: '网络诊断',
      description: '排查网络连接问题',
      actions: [
        '尝试ping 43.249.207.228',
        '使用curl测试API接口',
        '检查本地网络代理设置',
        '尝试使用不同网络环境'
      ]
    }
  ];
};