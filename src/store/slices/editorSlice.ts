// src/features/store/slices/editorSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { AnalysisResult } from '@/types/analysis';
import type { RootState } from '@/store/index';
import { analyzeCode } from '@/features/analysis/index';

interface EditorState {
  code: string;
  language: string;
  analysisResult: AnalysisResult | null;
  isAnalyzing: boolean;
  error: string | null;
}

const initialState: EditorState = {
  code: '',
  language: 'typescript',
  analysisResult: null,
  isAnalyzing: false,
  error: null,
};

// 异步分析代码
export const analyzeCodeThunk = createAsyncThunk(
  'editor/analyzeCode',
  async (code: string, { getState }) => {
    const state = getState() as RootState;
    const language = state.editor.language;
    return analyzeCode({code, language});
  }
);

export const editorSlice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    setCode: (state, action) => {
      state.code = action.payload;
    },
    setLanguage: (state, action) => {
      state.language = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(analyzeCodeThunk.pending, (state) => {
        state.isAnalyzing = true;
        state.error = null;
      })
      .addCase(analyzeCodeThunk.fulfilled, (state, action) => {
        state.isAnalyzing = false;
        state.analysisResult = action.payload;
      })
      .addCase(analyzeCodeThunk.rejected, (state, action) => {
        state.isAnalyzing = false;
        state.error = action.error.message || 'Analysis failed';
      });
  },
});

export const { setCode, setLanguage } = editorSlice.actions;
export default editorSlice.reducer;