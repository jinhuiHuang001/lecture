import type { RequestOptions } from '@@/plugin-request/request';
import type { RequestConfig } from '@umijs/max';
import { message, notification } from 'antd';

// 创建一个全局的消息处理函数
const showMessage = {
  success: (content: string) => {
    // 尝试使用 App.useApp 的 message，如果不可用则使用静态方法
    try {
      message.success(content);
    } catch (error) {
      console.log('Message success:', content);
    }
  },
  error: (content: string) => {
    try {
      message.error(content);
    } catch (error) {
      console.error('Message error:', content);
    }
  },
  warning: (content: string) => {
    try {
      message.warning(content);
    } catch (error) {
      console.warn('Message warning:', content);
    }
  },
};

// 错误处理方案： 错误类型
enum ErrorShowType {
  SILENT = 0,
  WARN_MESSAGE = 1,
  ERROR_MESSAGE = 2,
  NOTIFICATION = 3,
  REDIRECT = 9,
}
// 与后端约定的响应数据格式
interface ResponseStructure {
  success: boolean;
  data: any;
  errorCode?: number;
  errorMessage?: string;
  showType?: ErrorShowType;
}

/**
 * @name 错误处理
 * pro 自带的错误处理， 可以在这里做自己的改动
 * @doc https://umijs.org/docs/max/request#配置
 */
export const errorConfig: RequestConfig = {
  // 错误处理： umi@3 的错误处理方案。
  errorConfig: {
    // 错误抛出
    errorThrower: (res) => {
      const { success, data, errorCode, errorMessage, showType } =
        res as unknown as ResponseStructure;
      if (!success) {
        const error: any = new Error(errorMessage);
        error.name = 'BizError';
        error.info = { errorCode, errorMessage, showType, data };
        throw error; // 抛出自制的错误
      }
    },
    // 错误接收及处理
    errorHandler: (error: any, opts: any) => {
      if (opts?.skipErrorHandler) throw error;
      
      // 我们的 errorThrower 抛出的错误。
      if (error.name === 'BizError') {
        const errorInfo: ResponseStructure | undefined = error.info;
        if (errorInfo) {
          const { errorMessage, errorCode } = errorInfo;
          switch (errorInfo.showType) {
            case ErrorShowType.SILENT:
              // do nothing
              break;
            case ErrorShowType.WARN_MESSAGE:
              showMessage.warning(errorMessage);
              break;
            case ErrorShowType.ERROR_MESSAGE:
              showMessage.error(errorMessage);
              break;
            case ErrorShowType.NOTIFICATION:
              notification.open({
                description: errorMessage,
                message: errorCode,
              });
              break;
            case ErrorShowType.REDIRECT:
              // TODO: redirect
              break;
            default:
              showMessage.error(errorMessage);
          }
        }
      } else if (error.response) {
        // HTTP响应错误
        const { status, data } = error.response;
        console.error('API Error:', { status, data, url: error.config?.url });
        
        switch (status) {
          case 400:
            showMessage.error(data?.message || '请求参数错误');
            break;
          case 401:
            showMessage.error('用户未登录或登录已过期');
            // 清除token并跳转到登录页
            localStorage.removeItem('token');
            if (window.location.pathname !== '/user/login') {
              window.location.href = '/user/login';
            }
            break;
          case 403:
            showMessage.error('没有权限访问该资源');
            break;
          case 404:
            showMessage.error('请求的资源不存在');
            break;
          case 409:
            showMessage.error(data?.message || '数据冲突，请检查输入');
            break;
          case 422:
            showMessage.error(data?.message || '数据验证失败');
            break;
          case 500:
            showMessage.error('服务器内部错误，请稍后重试');
            break;
          case 502:
            showMessage.error('网关错误，请稍后重试');
            break;
          case 503:
            showMessage.error('服务暂时不可用，请稍后重试');
            break;
          default:
            showMessage.error(data?.message || `请求失败 (${status})`);
        }
      } else if (error.request) {
        // 请求已经成功发起，但没有收到响应
        console.error('Network Error:', error.request);
        showMessage.error('网络连接失败，请检查网络连接');
      } else {
        // 发送请求时出了点问题
        console.error('Request Setup Error:', error.message);
        showMessage.error('请求配置错误，请重试');
      }
    },
  },

  // 请求拦截器
  requestInterceptors: [
    (config: RequestOptions) => {
      // 拦截请求配置，进行个性化处理。
      const token = localStorage.getItem('token');
      if (token) {
        config.headers = {
          ...config.headers,
          'Authorization': `Bearer ${token}`,
        };
      }
      return config;
    },
  ],

  // 响应拦截器
  responseInterceptors: [
    (response) => {
      // 拦截响应数据，进行个性化处理
      const { status } = response;
      
      // 处理401未授权错误
      if (status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/user/login';
        return response;
      }
      
      return response;
    },
  ],
};
