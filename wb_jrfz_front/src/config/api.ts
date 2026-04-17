// API配置
export const API_CONFIG = {
  // 基础API地址（仅此处填写，统一生效；留空表示使用相对路径，通过代理转发）
  BASE_URL: 'http://47.99.222.139:8081',
  
  // API端点
  ENDPOINTS: {
    // 认证相关
    AUTH: {
      LOGIN: '/api/auth/login',
      REGISTER: '/api/auth/register',
      LOGOUT: '/api/auth/logout',
      FORGOT_PASSWORD: '/api/auth/forgot-password',
      RESET_PASSWORD: '/api/auth/reset-password',
      CURRENT_USER: '/api/auth/currentUser',
    },
    
    // 用户管理
    USER: {
      LIST: '/api/user',
      CREATE: '/api/user',
      GET_BY_ID: '/api/user/{id}',
      PROFILE: '/api/user/profile',
      TEST: '/api/user/test',
    },
    
    // 反欺诈指标
    INDICATORS: {
      LIST: '/api/fraud/indicators',
      CREATE: '/api/fraud/indicators',
      GET_BY_ID: '/api/fraud/indicators/{id}',
      UPDATE: '/api/fraud/indicators/{id}',
      DELETE: '/api/fraud/indicators/{id}',
    },
    
    // 分析任务
    TASKS: {
      LIST: '/api/fraud/tasks',
      CREATE: '/api/fraud/tasks',
      GET_BY_ID: '/api/fraud/tasks/{id}',
      UPDATE: '/api/fraud/tasks/{id}',
      DELETE: '/api/fraud/tasks/{id}',
      START: '/api/fraud/tasks/{id}/start',
      STOP: '/api/fraud/tasks/{id}/stop',
    },
    
    // 分析结果
    RESULTS: {
      LIST: '/api/fraud/results',
      CREATE: '/api/fraud/results',
      GET_BY_ID: '/api/fraud/results/{id}',
      UPDATE: '/api/fraud/results/{id}',
      DELETE: '/api/fraud/results/{id}',
      START: '/api/fraud/results/{taskId}/start', // 启动Spark任务分析
      STOP: '/api/fraud/results/{taskId}/stop', // 停止Spark任务分析
      STATUS: '/api/fraud/results/{taskId}/status', // 查询Spark任务状态
    },
    
  },
  
  // 请求超时时间
  TIMEOUT: parseInt(process.env.REACT_APP_API_TIMEOUT || '10000'),
  
  // 重试次数
  RETRY_TIMES: parseInt(process.env.REACT_APP_RETRY_TIMES || '3'),
  
  // 调试模式
  DEBUG: process.env.REACT_APP_DEBUG === 'true',
  
  // 日志级别
  LOG_LEVEL: process.env.REACT_APP_LOG_LEVEL || 'info',
  
  // 功能开关
  FEATURES: {
    ENABLE_MOCK: false, // 禁用mock数据，使用真实API
    ENABLE_API_TEST: process.env.REACT_APP_ENABLE_API_TEST !== 'false', // 默认开启
  },
};

// 获取完整的API URL
export const getApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// 检查是否为开发环境
export const isDev = process.env.NODE_ENV === 'development';

// 检查是否为生产环境
export const isProd = process.env.NODE_ENV === 'production';
