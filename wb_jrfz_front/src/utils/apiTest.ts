import { API_CONFIG } from '@/config/api';

// 简单的API连接测试工具
export const testApiConnection = async (): Promise<{
  success: boolean;
  message: string;
  details?: any;
}> => {
  try {
    console.log('Testing API connection to:', API_CONFIG.BASE_URL);
    
    // 测试基础连接
    const response = await fetch(`${API_CONFIG.BASE_URL}/api/auth/login`, {
      method: 'OPTIONS', // 使用OPTIONS请求测试CORS
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok || response.status === 404) {
      // 404也表示连接成功，只是路径可能不存在OPTIONS方法
      return {
        success: true,
        message: `API服务器连接成功 (${API_CONFIG.BASE_URL})`,
        details: {
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries())
        }
      };
    } else {
      return {
        success: false,
        message: `API服务器响应异常 (状态码: ${response.status})`,
        details: {
          status: response.status,
          statusText: response.statusText
        }
      };
    }
  } catch (error: any) {
    console.error('API connection test failed:', error);
    return {
      success: false,
      message: `API连接失败: ${error.message}`,
      details: {
        error: error.name,
        message: error.message,
        code: error.code
      }
    };
  }
};

// 测试登录接口
export const testLoginEndpoint = async (): Promise<{
  success: boolean;
  message: string;
  details?: any;
}> => {
  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'test',
        password: 'test'
      })
    });

    const data = await response.json();
    
    return {
      success: true,
      message: `登录接口响应正常 (状态码: ${response.status})`,
      details: {
        status: response.status,
        response: data
      }
    };
  } catch (error: any) {
    return {
      success: false,
      message: `登录接口测试失败: ${error.message}`,
      details: error
    };
  }
};

// 打印当前API配置
export const printApiConfig = () => {
  console.group('🔧 当前API配置');
  console.log('基础地址:', API_CONFIG.BASE_URL);
  console.log('超时时间:', API_CONFIG.TIMEOUT, 'ms');
  console.log('调试模式:', API_CONFIG.DEBUG);
  console.log('环境:', process.env.NODE_ENV);
  console.groupEnd();
};
