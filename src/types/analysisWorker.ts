// src/features/store/index.ts
import { configureStore } from '@reduxjs/toolkit';
import uiReducer from '@/store/slices/uiSlice';
import editorReducer from '@/store/slices/editorSlice';

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    editor: editorReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;