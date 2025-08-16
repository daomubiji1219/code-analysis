// import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
// import { configureStore } from '@reduxjs/toolkit';
// import { authSlice, loginAsync, registerAsync, updateProfileAsync, initializeAuth, logout, clearError, setUser } from './authSlice';
// import { authService } from '@/services/authService';
// import type { AuthState, LoginCredentials, RegisterData, User } from '@/types/auth';

// // Mock authService
// vi.mock('@/services/authService', () => ({
//   authService: {
//     login: vi.fn(),
//     register: vi.fn(),
//     updateProfile: vi.fn(),
//     getCurrentUser: vi.fn(),
//     getToken: vi.fn(),
//     logout: vi.fn()
//   }
// }));

// const mockAuthService = authService as any;

// describe('authSlice', () => {
//   let store: ReturnType<typeof configureStore>;
//   const initialState: AuthState = {
//     user: null,
//     isAuthenticated: false,
//     isLoading: false,
//     error: null,
//     token: null
//   };

//   beforeEach(() => {
//     store = configureStore({
//       reducer: {
//         auth: authSlice.reducer
//       }
//     });
//     vi.clearAllMocks();
//   });

//   afterEach(() => {
//     vi.resetAllMocks();
//   });

//   describe('Initial State', () => {
//     it('should have correct initial state', () => {
//       const state = store.getState().auth;
//       expect(state).toEqual(initialState);
//     });
//   });

//   describe('Synchronous Actions', () => {
//     it('should handle logout action', () => {
//       // Set up authenticated state first
//       store.dispatch(setUser({ id: '1', username: 'testuser', email: 'test@example.com' }));
      
//       // Dispatch logout
//       store.dispatch(logout());
      
//       const state = store.getState().auth;
//       expect(state.user).toBeNull();
//       expect(state.isAuthenticated).toBe(false);
//       expect(state.token).toBeNull();
//       expect(state.error).toBeNull();
//       expect(mockAuthService.logout).toHaveBeenCalled();
//     });

//     it('should handle clearError action', () => {
//       // Set up state with error
//       const storeWithError = configureStore({
//         reducer: { auth: authSlice.reducer },
//         preloadedState: {
//           auth: {
//             ...initialState,
//             error: 'Some error'
//           }
//         }
//       });
      
//       storeWithError.dispatch(clearError());
      
//       const state = storeWithError.getState().auth;
//       expect(state.error).toBeNull();
//     });

//     it('should handle setUser action', () => {
//       const user: User = {
//         id: '1',
//         username: 'testuser',
//         email: 'test@example.com'
//       };
      
//       store.dispatch(setUser(user));
      
//       const state = store.getState().auth;
//       expect(state.user).toEqual(user);
//       expect(state.isAuthenticated).toBe(true);
//     });

//     it('should handle setUser with null', () => {
//       store.dispatch(setUser(null));
      
//       const state = store.getState().auth;
//       expect(state.user).toBeNull();
//       expect(state.isAuthenticated).toBe(false);
//     });
//   });

//   describe('loginAsync', () => {
//     const credentials: LoginCredentials = {
//       username: 'testuser',
//       password: 'password123'
//     };

//     const mockResponse = {
//       user: { id: '1', username: 'testuser', email: 'test@example.com' },
//       token: 'mock-token',
//       message: 'Login successful'
//     };

//     it('should handle successful login', async () => {
//       mockAuthService.login.mockResolvedValueOnce(mockResponse);
      
//       await store.dispatch(loginAsync(credentials));
      
//       const state = store.getState().auth;
//       expect(state.isLoading).toBe(false);
//       expect(state.user).toEqual(mockResponse.user);
//       expect(state.token).toBe(mockResponse.token);
//       expect(state.isAuthenticated).toBe(true);
//       expect(state.error).toBeNull();
//       expect(mockAuthService.login).toHaveBeenCalledWith(credentials);
//     });

//     it('should handle login failure', async () => {
//       const errorMessage = 'Invalid credentials';
//       mockAuthService.login.mockRejectedValueOnce(new Error(errorMessage));
      
//       await store.dispatch(loginAsync(credentials));
      
//       const state = store.getState().auth;
//       expect(state.isLoading).toBe(false);
//       expect(state.user).toBeNull();
//       expect(state.token).toBeNull();
//       expect(state.isAuthenticated).toBe(false);
//       expect(state.error).toBe(errorMessage);
//     });

//     it('should set loading state during login', () => {
//       mockAuthService.login.mockImplementation(() => new Promise(() => {})); // Never resolves
      
//       store.dispatch(loginAsync(credentials));
      
//       const state = store.getState().auth;
//       expect(state.isLoading).toBe(true);
//       expect(state.error).toBeNull();
//     });
//   });

//   describe('registerAsync', () => {
//     const registerData: RegisterData = {
//       username: 'newuser',
//       email: 'newuser@example.com',
//       password: 'password123',
//       confirmPassword: 'password123'
//     };

//     const mockResponse = {
//       user: { id: '2', username: 'newuser', email: 'newuser@example.com' },
//       token: 'new-token',
//       message: 'Registration successful'
//     };

//     it('should handle successful registration', async () => {
//       mockAuthService.register.mockResolvedValueOnce(mockResponse);
      
//       await store.dispatch(registerAsync(registerData));
      
//       const state = store.getState().auth;
//       expect(state.isLoading).toBe(false);
//       expect(state.user).toEqual(mockResponse.user);
//       expect(state.token).toBe(mockResponse.token);
//       expect(state.isAuthenticated).toBe(true);
//       expect(state.error).toBeNull();
//       expect(mockAuthService.register).toHaveBeenCalledWith(registerData);
//     });

//     it('should handle registration failure', async () => {
//       const errorMessage = 'Username already exists';
//       mockAuthService.register.mockRejectedValueOnce(new Error(errorMessage));
      
//       await store.dispatch(registerAsync(registerData));
      
//       const state = store.getState().auth;
//       expect(state.isLoading).toBe(false);
//       expect(state.user).toBeNull();
//       expect(state.token).toBeNull();
//       expect(state.isAuthenticated).toBe(false);
//       expect(state.error).toBe(errorMessage);
//     });

//     it('should set loading state during registration', () => {
//       mockAuthService.register.mockImplementation(() => new Promise(() => {}));
      
//       store.dispatch(registerAsync(registerData));
      
//       const state = store.getState().auth;
//       expect(state.isLoading).toBe(true);
//       expect(state.error).toBeNull();
//     });
//   });

//   describe('updateProfileAsync', () => {
//     const updates = {
//       username: 'updateduser',
//       email: 'updated@example.com'
//     };

//     const updatedUser: User = {
//       id: '1',
//       username: 'updateduser',
//       email: 'updated@example.com'
//     };

//     beforeEach(() => {
//       // Set up authenticated state
//       store.dispatch(setUser({
//         id: '1',
//         username: 'testuser',
//         email: 'test@example.com'
//       }));
//     });

//     it('should handle successful profile update', async () => {
//       mockAuthService.updateProfile.mockResolvedValueOnce(updatedUser);
      
//       await store.dispatch(updateProfileAsync(updates));
      
//       const state = store.getState().auth;
//       expect(state.isLoading).toBe(false);
//       expect(state.user).toEqual(updatedUser);
//       expect(state.error).toBeNull();
//       expect(mockAuthService.updateProfile).toHaveBeenCalledWith(updates);
//     });

//     it('should handle profile update failure', async () => {
//       const errorMessage = 'Update failed';
//       mockAuthService.updateProfile.mockRejectedValueOnce(new Error(errorMessage));
      
//       await store.dispatch(updateProfileAsync(updates));
      
//       const state = store.getState().auth;
//       expect(state.isLoading).toBe(false);
//       expect(state.error).toBe(errorMessage);
//     });

//     it('should set loading state during profile update', () => {
//       mockAuthService.updateProfile.mockImplementation(() => new Promise(() => {}));
      
//       store.dispatch(updateProfileAsync(updates));
      
//       const state = store.getState().auth;
//       expect(state.isLoading).toBe(true);
//       expect(state.error).toBeNull();
//     });
//   });

//   describe('initializeAuth', () => {
//     it('should initialize with existing user and token', async () => {
//       const mockUser: User = {
//         id: '1',
//         username: 'testuser',
//         email: 'test@example.com'
//       };
//       const mockToken = 'existing-token';
      
//       mockAuthService.getCurrentUser.mockReturnValueOnce(mockUser);
//       mockAuthService.getToken.mockReturnValueOnce(mockToken);
      
//       await store.dispatch(initializeAuth());
      
//       const state = store.getState().auth;
//       expect(state.user).toEqual(mockUser);
//       expect(state.token).toBe(mockToken);
//       expect(state.isAuthenticated).toBe(true);
//       expect(state.isLoading).toBe(false);
//     });

//     it('should initialize with no user or token', async () => {
//       mockAuthService.getCurrentUser.mockReturnValueOnce(null);
//       mockAuthService.getToken.mockReturnValueOnce(null);
      
//       await store.dispatch(initializeAuth());
      
//       const state = store.getState().auth;
//       expect(state.user).toBeNull();
//       expect(state.token).toBeNull();
//       expect(state.isAuthenticated).toBe(false);
//       expect(state.isLoading).toBe(false);
//     });

//     it('should initialize with user but no token', async () => {
//       const mockUser: User = {
//         id: '1',
//         username: 'testuser',
//         email: 'test@example.com'
//       };
      
//       mockAuthService.getCurrentUser.mockReturnValueOnce(mockUser);
//       mockAuthService.getToken.mockReturnValueOnce(null);
      
//       await store.dispatch(initializeAuth());
      
//       const state = store.getState().auth;
//       expect(state.user).toBeNull();
//       expect(state.token).toBeNull();
//       expect(state.isAuthenticated).toBe(false);
//       expect(state.isLoading).toBe(false);
//     });

//     it('should initialize with token but no user', async () => {
//       const mockToken = 'existing-token';
      
//       mockAuthService.getCurrentUser.mockReturnValueOnce(null);
//       mockAuthService.getToken.mockReturnValueOnce(mockToken);
      
//       await store.dispatch(initializeAuth());
      
//       const state = store.getState().auth;
//       expect(state.user).toBeNull();
//       expect(state.token).toBeNull();
//       expect(state.isAuthenticated).toBe(false);
//       expect(state.isLoading).toBe(false);
//     });
//   });

//   describe('Edge Cases', () => {
//     it('should handle multiple concurrent login attempts', async () => {
//       const credentials1: LoginCredentials = { username: 'user1', password: 'pass1' };
//       const credentials2: LoginCredentials = { username: 'user2', password: 'pass2' };
      
//       mockAuthService.login
//         .mockResolvedValueOnce({
//           user: { id: '1', username: 'user1', email: 'user1@example.com' },
//           token: 'token1'
//         })
//         .mockResolvedValueOnce({
//           user: { id: '2', username: 'user2', email: 'user2@example.com' },
//           token: 'token2'
//         });
      
//       const [result1, result2] = await Promise.all([
//         store.dispatch(loginAsync(credentials1)),
//         store.dispatch(loginAsync(credentials2))
//       ]);
      
//       // Both should succeed, but the final state should reflect the last completed action
//       expect(result1.type).toBe('auth/login/fulfilled');
//       expect(result2.type).toBe('auth/login/fulfilled');
      
//       const state = store.getState().auth;
//       expect(state.isAuthenticated).toBe(true);
//       expect(state.isLoading).toBe(false);
//     });

//     it('should handle logout after failed login', async () => {
//       mockAuthService.login.mockRejectedValueOnce(new Error('Login failed'));
      
//       await store.dispatch(loginAsync({ username: 'test', password: 'test' }));
//       store.dispatch(logout());
      
//       const state = store.getState().auth;
//       expect(state.user).toBeNull();
//       expect(state.isAuthenticated).toBe(false);
//       expect(state.error).toBeNull(); // logout should clear error
//     });
//   });
// });