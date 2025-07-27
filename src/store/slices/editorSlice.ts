// src/features/store/slices/editorSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { AnalysisResult,TSAnalysisResult,JSAnalysisResult, SupportedLanguage } from '@/types/analysis';
// import type { RootState } from '@/store/index';
// import { analyzeCode } from '@/features/analysis/index';
import {ParserService} from '@/services/parserService';

interface EditorState {
  code: string;
  language: SupportedLanguage;
  analysisResult: AnalysisResult | TSAnalysisResult | JSAnalysisResult | null;
  isAnalyzing: boolean;
  error: string | null;
}

const parserService = new ParserService();

const initialState: EditorState = {
  code: '',
  language: 'typescript',
  analysisResult: null,
  isAnalyzing: false,
  error: null,
};

// 异步分析代码
export const analyzeCode = createAsyncThunk(
  'editor/analyzeCode',
  async ({ code, language }: { code: string; language: SupportedLanguage }, { rejectWithValue }) => {
    try {
      const result= await parserService.parseCode(code, language);
      return result;
    } catch (error) {
      return rejectWithValue((error as Error).message || 'Unknown error');
    }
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
      .addCase(analyzeCode.pending, (state) => {
        state.isAnalyzing = true;
        state.error = null;
      })
      .addCase(analyzeCode.fulfilled, (state, action) => {
        state.isAnalyzing = false;
        state.analysisResult = action.payload;
      })
      .addCase(analyzeCode.rejected, (state, action) => {
        state.isAnalyzing = false;
        state.error = action.error.message || 'Analysis failed';
      });
  },
});

export const { setCode, setLanguage } = editorSlice.actions;
export default editorSlice.reducer;