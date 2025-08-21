// 配置axios
import axios, { AxiosError } from 'axios';
import type {AxiosInstance} from 'axios'
import type { AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

// API 基础配置
const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 10000,
  withCredentials: true, // 允许携带 Cookie
  headers: {
    'Content-Type': 'application/json'
  }
};

// 创建 axios 实例
export const apiClient: AxiosInstance = axios.create(API_CONFIG);

// 请求拦截器
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 可以在这里添加请求头、token 等
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as typeof error.config & { _retry?: boolean };
    
    // 处理 401 错误，尝试刷新 token
    if (
      error.response?.status === 401 && 
      originalRequest && 
      !originalRequest._retry && 
      originalRequest.url !== '/auth/refresh-token'
    ) {
      originalRequest._retry = true;
      
      try {
        await apiClient.post('/auth/refresh-token');
        // 刷新成功，重试原始请求
        return apiClient(originalRequest);
      } catch {
        // 刷新失败，跳转到登录页面或清除用户数据
        // 这里可以触发全局的登出逻辑
        window.dispatchEvent(new CustomEvent('auth:logout'));
        throw new Error('认证已过期，请重新登录');
      }
    }
    
    // 处理其他错误
    if (error.response?.data && typeof error.response.data === 'object' && 'message' in error.response.data) {
      throw new Error(error.response.data.message as string);
    }
    
    throw new Error(error.message || '网络请求失败');
  }
);

// 导出默认实例
export default apiClient;

// 导出创建新实例的函数
export const createApiClient = (config?: AxiosRequestConfig): AxiosInstance => {
  return axios.create({ ...API_CONFIG, ...config });
};

// 导出常用的请求方法
export const api = {
  get: <T = unknown>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => 
    apiClient.get(url, config),
  
  post: <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => 
    apiClient.post(url, data, config),
  
  put: <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => 
    apiClient.put(url, data, config),
  
  delete: <T = unknown>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => 
    apiClient.delete(url, config),
  
  patch: <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => 
    apiClient.patch(url, data, config)
};