// src/store/slices/authSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { AuthState, LoginCredentials, RegisterData, User } from '@/types/auth';
import { authService } from '@/services/authService';

/**
 * 认证状态的初始值
 * @property {User | null} user - 当前登录用户信息
 * @property {boolean} isAuthenticated - 是否已认证
 * @property {boolean} isLoading - 异步操作是否正在执行
 * @property {string | null} error - 错误信息
 * @property {string | null} token - 认证令牌（因使用HttpOnly Cookie，此处始终为null）
 */
const initialState: AuthState = {
  user: null,
  isAuthenticated: true,
  isLoading: false,
  error: null,
  token: null,
};

/**
 * 异步登录操作
 * @param {LoginCredentials} credentials - 登录凭证（用户名和密码）
 * @returns {Promise<AuthResponse>} 包含用户信息和消息的认证响应
 */
export const loginAsync = createAsyncThunk(
  'auth/login',
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      const response = await authService.login(credentials);
      return response;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

/**
 * 异步注册操作
 * @param {RegisterData} data - 注册信息（用户名、邮箱、密码等）
 * @returns {Promise<AuthResponse>} 包含用户信息和消息的认证响应
 */
export const registerAsync = createAsyncThunk(
  'auth/register',
  async (data: RegisterData, { rejectWithValue }) => {
    try {
      const response = await authService.register(data);
      return response;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

/**
 * 异步更新用户信息操作
 * @param {Partial<Pick<User, 'username' | 'email' | 'avatar'>>} updates - 需要更新的用户信息
 * @returns {Promise<User>} 更新后的用户信息
 */
export const updateProfileAsync = createAsyncThunk(
  'auth/updateProfile',
  async (updates: Partial<Pick<User, 'username' | 'email' | 'avatar'>>, { rejectWithValue }) => {
    try {
      const user = await authService.updateProfile(updates);
      return user;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

/**
 * 异步登出操作
 * @returns {Promise<boolean>} 登出成功与否
 */
export const logoutAsync = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
      return true;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

/**
 * 初始化认证状态
 * 验证服务器端认证状态并同步最新用户信息
 * @returns {Promise<{user: User | null, isValid: boolean}>} 包含用户信息和认证有效性的对象
 */
export const initializeAuth = createAsyncThunk(
  'auth/initialize',
  async () => {
    const localUser = authService.getCurrentUser();

    
    if (!localUser) {
      return { user: null, isValid: false };
    }

    try {
      // 验证服务器端认证状态
      const isValid = await authService.checkAuthStatus();
      if (isValid) {
        // 获取最新用户信息
        const user = await authService.fetchCurrentUser();
        return { user, isValid: true };
      } else {
        return { user: null, isValid: false };
      }
    } catch {
      return { user: null, isValid: false };
    }
  }
);

/**
 * 认证状态切片
 * 管理用户认证相关的状态及操作
 */
export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    /**
     * 登出（同步操作）
     * 仅更新本地状态，实际登出应通过logoutAsync处理
     */
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.token = null;
      state.error = null;
    },
    /**
     * 清除错误信息
     */
    clearError: (state) => {
      state.error = null;
    },
    /**
     * 设置用户信息
     * @param {PayloadAction<User | null>} action - 包含用户信息的action
     */
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload; // 转换为布尔值表示是否认证
    },
  },
  extraReducers: (builder) => {
    builder
      // 处理登录异步操作
      .addCase(loginAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = null; // 不存储token（使用HttpOnly Cookie）
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
      })
      // 处理注册异步操作
      .addCase(registerAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = null;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(registerAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
      })
      // 处理更新用户信息异步操作
      .addCase(updateProfileAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateProfileAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(updateProfileAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // 处理登出异步操作
      .addCase(logoutAsync.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutAsync.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.token = null;
        state.error = null;
      })
      .addCase(logoutAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        // 即使登出失败也清除本地状态
        state.user = null;
        state.isAuthenticated = false;
        state.token = null;
      })
      // 处理初始化认证状态异步操作
      .addCase(initializeAuth.fulfilled, (state, action) => {
        const { user, isValid } = action.payload;
        if (user && isValid) {
          state.user = user;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.isAuthenticated = false;
        }
        state.token = null;
        state.isLoading = false;
      });
  },
});

export const { logout, clearError, setUser } = authSlice.actions;
export default authSlice.reducer;