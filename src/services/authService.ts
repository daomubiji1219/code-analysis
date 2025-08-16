// src/services/authService.ts
import type { User, LoginCredentials, RegisterData, AuthResponse } from '@/types/auth';

class AuthService {
  private readonly STORAGE_KEYS = {
    USER: 'ai_code_reviewer_user'
  };

  private readonly API_BASE_URL = 'http://localhost:3000/api';

  // HTTP请求工具方法 - 支持 Cookie 认证
  private async request(url: string, options: RequestInit = {}): Promise<unknown> {
    
    const config: RequestInit = {
      credentials: 'include', // 重要：允许携带 Cookie
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };

    try {
      const response = await fetch(`${this.API_BASE_URL}${url}`, config);
      
      // 处理 401 错误，尝试刷新 token
      if (response.status === 401 && url !== '/auth/refresh-token') {
        try {
          const refreshResponse = await fetch(`${this.API_BASE_URL}/auth/refresh-token`, {
            method: 'POST',
            credentials: 'include',
          });
          
          if (refreshResponse.ok) {
            // 刷新成功，重试原始请求
            return this.request(url, options);
          }
        } catch (error) {
          // 刷新失败，清除本地用户信息
          this.clearUserData();
          throw new Error('认证已过期，请重新登录');
        }
      }
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || '请求失败');
      }
      
      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('网络请求失败');
    }
  }

  // 验证token有效性（通过后端API）
  private async validateToken(): Promise<boolean> {
    try {
      await this.request('/auth/verify-token', {
        method: 'POST'
      });
      return true;
    } catch {
      return false;
    }
  }

  // 登录
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        username: credentials.username,
        password: credentials.password
      })
    }) as { user: User; token: string; message?: string };

    // 只保存用户信息到localStorage（token由HttpOnly Cookie管理）
    localStorage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(response.user));

    return {
      user: response.user,
      token: response.token,
      message: response.message || '登录成功'
    };
  }

  // 注册
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: data.username,
        email: data.email,
        password: data.password,
        confirmPassword: data.confirmPassword
      })
    }) as { user: User; token: string; message?: string };

    // 只保存用户信息到localStorage（token由HttpOnly Cookie管理）
    localStorage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(response.user));

    return {
      user: response.user,
      token: response.token,
      message: response.message || '注册成功'
    };
  }

  // 登出
  async logout(): Promise<void> {
    try {
      // 调用后端登出接口清除HttpOnly Cookie
      await this.request('/auth/logout', {
        method: 'POST'
      });
    } catch (error) {
      // 即使后端调用失败也要清除本地数据
      console.warn('后端登出失败:', error);
    } finally {
      this.clearUserData();
    }
  }

  // 清除本地用户数据
  private clearUserData(): void {
    localStorage.removeItem(this.STORAGE_KEYS.USER);
  }

  // 获取当前用户
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem(this.STORAGE_KEYS.USER);
    
    if (!userStr) {
      return null;
    }
    
    try {
      return JSON.parse(userStr);
    } catch {
      this.clearUserData(); // 清除无效数据
      return null;
    }
  }

  // 从后端获取当前用户信息
  async getCurrentUserFromServer(): Promise<User | null> {
    try {
      const response = await this.request('/auth/me') as { user: User };
      
      // 更新localStorage中的用户信息
      localStorage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(response.user));
      
      return response.user;
    } catch {
      this.clearUserData(); // token无效，清除本地数据
      return null;
    }
  }

  // 检查是否已认证（基于本地用户信息）
  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }

  // 异步检查认证状态（验证Cookie中的token有效性）
  async isAuthenticatedAsync(): Promise<boolean> {
    const user = this.getCurrentUser();
    if (!user) {
      return false;
    }

    return this.checkAuthStatus();
  }

  // 验证认证状态
  async checkAuthStatus(): Promise<boolean> {
    try {
      await this.request('/auth/check');
      return true;
    } catch {
      return false;
    }
  }

  // 获取用户信息（从服务器）
  async fetchCurrentUser(): Promise<User> {
    const response = await this.request('/auth/me') as { user: User };
    
    if (response.user) {
      localStorage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(response.user));
    }
    
    return response.user;
  }

  // 兼容性方法 - 返回 null（因为使用 HttpOnly Cookie）
   getToken(): string | null {
     return null;
   }

   // 更新用户信息
   async updateProfile(updates: Partial<Pick<User, 'username' | 'email' | 'avatar'>>): Promise<User> {
    const response = await this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updates)
    }) as { user: User };

    // 更新localStorage中的用户信息
    localStorage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(response.user));

    return response.user;
  }
}

export const authService = new AuthService();