// src/features/store/slices/editorSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { AnalysisResult,TSAnalysisResult,JSAnalysisResult, SupportedLanguage } from '@/types/analysis';
import {ParserService} from '@/services/parserService';
import { cacheService } from '@/services/cacheService';

interface EditorState {
  code: string;
  language: SupportedLanguage;
  analysisResult: AnalysisResult | TSAnalysisResult | JSAnalysisResult | null;
  isAnalyzing: boolean;
  error: string | null;
  cacheHit: boolean; // 是否命中缓存
}

const parserService = new ParserService();

const initialState: EditorState = {
  code: '',
  language: 'typescript',
  analysisResult: null,
  isAnalyzing: false,
  error: null,
  cacheHit: false,
};

// 异步分析代码
export const analyzeCode = createAsyncThunk(
  'editor/analyzeCode',
  async ({ 
    code, 
    language
  }: { 
    code: string; 
    language: SupportedLanguage;
  }, { rejectWithValue, dispatch }) => {
    try {
      // 检查缓存
      const cachedResult = cacheService.get(code, language);
      if (cachedResult) {
        dispatch(setCacheHit(true));
        return {
          result: cachedResult,
          fromCache: true
        };
      }
      
      dispatch(setCacheHit(false));
      const result = await parserService.parseCode(code, language);
      
      return {
        result,
        fromCache: false
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : '分析失败');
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
    clearAnalysisResult: (state) => {
      state.analysisResult = null;
      state.error = null;
      state.cacheHit = false;
    },
    setCacheHit: (state, action) => {
      state.cacheHit = action.payload;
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
        state.analysisResult = action.payload.result;
        state.error = null;
      })
      .addCase(analyzeCode.rejected, (state, action) => {
        state.isAnalyzing = false;
        state.error = action.payload as string;
        state.analysisResult = null;
      });
  },
});

export const { setCode, setLanguage, clearAnalysisResult, setCacheHit } = editorSlice.actions;
export default editorSlice.reducer;