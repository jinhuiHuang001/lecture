import { request } from '@umijs/max';
import { API_CONFIG, getApiUrl } from '@/config/api';

// 用户认证相关接口类型定义
export interface LoginParams {
  username: string;
  password: string;
}

export interface RegisterParams {
  username: string;
  password: string;
  confirmPassword: string;
  email: string;
  phoneNumber: string;
}

// 后端实际返回的格式
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

export interface LoginResult {
  token?: string;
  message?: string;
  success?: boolean;
}

// 登录成功时data字段的类型
export interface LoginData {
  token: string;
  user?: UserProfile;
}

export interface RegisterResult {
  message?: string;
  success?: boolean;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  phoneNumber: string;
  isActive: boolean;
  avatar?: string;
}

/** 用户登录接口 POST /api/auth/login */
export async function login(body: LoginParams, options?: { [key: string]: any }) {
  const response = await request<any>(API_CONFIG.ENDPOINTS.AUTH.LOGIN, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    timeout: API_CONFIG.TIMEOUT,
    ...(options || {}),
  });

  // 适配后端新响应格式：{ success: boolean, message: string, data: string(token) }
  if (response?.success && typeof response?.data === 'string') {
    return {
      success: true,
      token: response.data,
      message: response.message || '登录成功',
    };
  }

  return {
    success: false,
    message: response?.message || '登录失败',
    token: undefined,
  };
}

/** 用户注册接口 POST /api/auth/register */
export async function register(body: RegisterParams, options?: { [key: string]: any }) {
  return request<RegisterResult>(API_CONFIG.ENDPOINTS.AUTH.REGISTER, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    timeout: API_CONFIG.TIMEOUT,
    ...(options || {}),
  });
}

/** 退出登录接口 POST /api/auth/logout */
export async function logout(options?: { [key: string]: any }) {
  return request<Record<string, any>>(API_CONFIG.ENDPOINTS.AUTH.LOGOUT, {
    method: 'POST',
    timeout: API_CONFIG.TIMEOUT,
    ...(options || {}),
  });
}

/** 获取当前用户信息 GET /api/user/profile */
export async function getCurrentUser(options?: { [key: string]: any }) {
  // 不需要手动添加Authorization header，请求拦截器会自动添加
  const response = await request<any>(API_CONFIG.ENDPOINTS.USER.PROFILE, {
    method: 'GET',
    timeout: API_CONFIG.TIMEOUT,
    ...(options || {}),
  });

  // 新响应格式：以 success 为准
  if (response?.success && response?.data) {
    return response.data as UserProfile;
  }
  throw new Error(response?.message || '获取用户信息失败');
}

/** 忘记密码 - 发送验证码 POST /api/auth/forgot-password */
export async function sendForgotPasswordCode(body: { email: string }, options?: { [key: string]: any }) {
  return request<{ message: string }>(API_CONFIG.ENDPOINTS.AUTH.FORGOT_PASSWORD, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    timeout: API_CONFIG.TIMEOUT,
    ...(options || {}),
  });
}

/** 重置密码接口 POST /api/auth/reset-password */
export async function resetPassword(
  email: string, 
  body: { 
    verificationCode: string; 
    newPassword: string; 
    confirmPassword: string; 
  }, 
  options?: { [key: string]: any }
) {
  return request<{ message: string }>(`${API_CONFIG.ENDPOINTS.AUTH.RESET_PASSWORD}?email=${email}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    timeout: API_CONFIG.TIMEOUT,
    ...(options || {}),
  });
}

/** 测试受保护接口 GET /api/user/test */
export async function testProtectedApi(options?: { [key: string]: any }) {
  const token = localStorage.getItem('token');
  return request<{ message: string }>(API_CONFIG.ENDPOINTS.USER.TEST, {
    method: 'GET',
    headers: {
      'Authorization': token ? `Bearer ${token}` : '',
    },
    timeout: API_CONFIG.TIMEOUT,
    ...(options || {}),
  });
}
