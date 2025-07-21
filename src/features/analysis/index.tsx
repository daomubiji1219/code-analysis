// src/features/analysis/index.ts
import { createAsyncThunk } from '@reduxjs/toolkit';
import { message } from 'antd';

// 模拟分析函数（例如网络请求或本地分析）
export const analyzeCode = createAsyncThunk(
  'editor/analyzeCode',
  async ({ code, language }: { code: string; language: string }, { rejectWithValue }) => {
    try {
        console.log(code);
      // 模拟异步分析延迟
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // 模拟分析结果（你可以根据语言返回不同结果）
      const fakeResult = {
        typescript: '代码质量良好，但建议使用更严格的类型定义。',
        javascript: '建议使用 const/let 替代 var，代码可读性一般。',
        python: '缩进规范良好，但函数命名可以更具描述性。',
      };

      const result = fakeResult[language as keyof typeof fakeResult] || '暂不支持该语言分析';

      message.success(`分析完成：${result}`);
      return result;
    } catch (error) {
        console.error('代码分析失败：', error);
      return rejectWithValue('代码分析失败，请稍后重试');
    }
  }
);
