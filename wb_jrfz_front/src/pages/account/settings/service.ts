import { request } from '@umijs/max';
import { getCurrentUser as getUser } from '@/services/auth/api';
import type { CurrentUser, GeographicItemType } from './data';

export async function queryCurrent(): Promise<{ data: CurrentUser }> {
  try {
    // 使用正确的API获取用户信息
    const userInfo = await getUser();
    
    // 转换为页面期望的格式
    return {
      data: {
        name: userInfo.username,
        avatar: userInfo.avatar,
        userid: userInfo.id?.toString() || '',
        username: userInfo.username,
        email: userInfo.email || '',
        signature: '',
        title: '',
        group: '',
        tags: [],
        notifyCount: 12,
        unreadCount: 11,
        country: 'China',
        geographic: {
          province: { name: '', id: '' },
          city: { name: '', id: '' },
        },
        address: '',
        phone: userInfo.phoneNumber || '',
        notice: [],
      }
    };
  } catch (error) {
    console.error('获取用户信息失败:', error);
    throw error;
  }
}

export async function queryProvince(): Promise<{ data: GeographicItemType[] }> {
  return request('/api/geographic/province');
}

export async function queryCity(
  province: string,
): Promise<{ data: GeographicItemType[] }> {
  return request(`/api/geographic/city/${province}`);
}

export async function query() {
  return request('/api/users');
}
