// 认证服务
import type { AxiosInstance } from 'axios';
import { apiClient } from '@/utils/api';
import type { User, LoginCredentials, RegisterData, AuthResponse } from '@/types/auth';

/**
 * 认证服务类
 * 处理用户登录、注册、登出、用户信息管理等认证相关操作
 */
class AuthService {
  // 本地存储键名常量
  private readonly STORAGE_KEYS = {
    USER: 'ai_code_reviewer_user'
  };

  // API客户端实例
  private api: AxiosInstance;

  /**
   * 构造函数
   * 初始化API客户端并设置事件监听
   */
  constructor() {
    // 使用统一的API客户端
    this.api = apiClient;
    
    // 监听全局登出事件
    window.addEventListener('auth:logout', () => {
      this.clearUserData();
    });
  }

  // ------------------------------
  // 认证核心操作
  // ------------------------------

  /**
   * 用户登录
   * @param credentials 登录凭证（用户名和密码）
   * @returns 包含用户信息、token和消息的认证响应
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await this.api.post('/auth/login', {
      username: credentials.username,
      password: credentials.password
    });

    const data = response.data as { user: User; token: string; message?: string };

    // 只保存用户信息到localStorage（token由HttpOnly Cookie管理）
    localStorage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(data.user));

    return {
      user: data.user,
      token: data.token,
      message: data.message || '登录成功'
    };
  }

  /**
   * 用户注册
   * @param data 注册信息（用户名、邮箱、密码等）
   * @returns 包含用户信息、token和消息的认证响应
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await this.api.post('/auth/register', {
      username: data.username,
      email: data.email,
      password: data.password,
      confirmPassword: data.confirmPassword
    });

    const responseData = response.data as { user: User; token: string; message?: string };

    // 只保存用户信息到localStorage（token由HttpOnly Cookie管理）
    localStorage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(responseData.user));

    return {
      user: responseData.user,
      token: responseData.token,
      message: responseData.message || '注册成功'
    };
  }

  /**
   * 用户登出
   * 调用后端登出接口并清除本地用户数据
   */
  async logout(): Promise<void> {
    try {
      // 调用后端登出接口清除HttpOnly Cookie
      await this.api.post('/auth/logout');
    } catch (error) {
      // 即使后端调用失败也要清除本地数据
      console.warn('后端登出失败:', error);
    } finally {
      this.clearUserData();
    }
  }

  // ------------------------------
  // 用户信息管理
  // ------------------------------

  /**
   * 获取当前用户信息（从本地存储）
   * @returns 用户信息或null（未登录或数据无效）
   */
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

  /**
   * 从服务器获取当前用户信息
   * @returns 用户信息或null（获取失败）
   */
  async getCurrentUserFromServer(): Promise<User | null> {
    try {
      const response = await this.api.get('/auth/me');
      const data = response.data as { user: User };
      
      // 更新localStorage中的用户信息
      localStorage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(data.user));
      
      return data.user;
    } catch {
      this.clearUserData(); // token无效，清除本地数据
      return null;
    }
  }

  /**
   * 从服务器获取用户信息并更新本地存储
   * @returns 用户信息
   */
  async fetchCurrentUser(): Promise<User> {
    const response = await this.api.get('/auth/me');
    const data = response.data as { user: User };
    
    if (data.user) {
      localStorage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(data.user));
    }
    
    return data.user;
  }

  /**
   * 更新用户个人资料
   * @param updates 需要更新的用户信息（用户名、邮箱、头像等）
   * @returns 更新后的用户信息
   */
  async updateProfile(updates: Partial<Pick<User, 'username' | 'email' | 'avatar'>>): Promise<User> {
    const response = await this.api.put('/auth/profile', updates);
    const data = response.data as { user: User };

    // 更新localStorage中的用户信息
    localStorage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(data.user));

    return data.user;
  }

  /**
   * 清除本地存储的用户数据
   */
  private clearUserData(): void {
    localStorage.removeItem(this.STORAGE_KEYS.USER);
  }

  // ------------------------------
  // 认证状态检查
  // ------------------------------

  /**
   * 检查是否已认证（基于本地用户信息）
   * @returns 是否已认证
   */
  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }

  /**
   * 异步检查认证状态（验证Cookie中的token有效性）
   * @returns 是否已认证
   */
  async isAuthenticatedAsync(): Promise<boolean> {
    const user = this.getCurrentUser();
    if (!user) {
      return false;
    }

    return this.checkAuthStatus();
  }

  /**
   * 验证认证状态（通过后端接口）
   * @returns 认证是否有效
   */
  async checkAuthStatus(): Promise<boolean> {
    try {
      await this.api.get('/auth/check');
      return true;
    } catch {
      return false;
    }
  }

  // ------------------------------
  // 兼容性方法
  // ------------------------------

  /**
   * 获取token（兼容性方法）
   * 因为使用HttpOnly Cookie管理token，所以返回null
   * @returns null
   */
  getToken(): string | null {
    return null;
  }
}

export const authService = new AuthService();


  // // 验证token有效性（通过后端API）
  // private async validateToken(): Promise<boolean> {
  //   try {
  //     await this.api.post('/auth/verify-token');
  //     return true;
  //   } catch {
  //     return false;
  //   }
  // }
