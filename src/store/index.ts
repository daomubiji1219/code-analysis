// src/features/store/index.ts
import { configureStore } from '@reduxjs/toolkit';
import uiReducer from '@/store/slices/uiSlice';
import editorReducer from './slices/editorSlice';
import authReducer from './slices/authSlice';

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    editor: editorReducer,
    auth: authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;