import { AnalyzerFactory } from '@/services/analyzers/AnalyzerFactory';
import type { SupportedLanguage, JSAnalysisResult, TSAnalysisResult } from '@/types/analysis';

// Worker消息类型
type ParserMessage = {
  id?: number;
  type: 'PARSE_CODE';
  payload: {
    code: string;
    language?: SupportedLanguage;
    filename?: string;
  };
};

type WorkerResponse = {
  id?: number;
  type: 'PARSE_COMPLETE' | 'PARSE_ERROR';
  result?: JSAnalysisResult | TSAnalysisResult;
  error?: string;
};

// Worker消息处理
self.onmessage = async (event: MessageEvent<ParserMessage>) => {
  const { id, type, payload } = event.data;
  
  try {
    switch (type) {
      case 'PARSE_CODE': {
        if (!payload) {
          throw new Error('Missing payload for PARSE_CODE');
        }
        
        const { code, language, filename } = payload;
        
        if (!code) {
          throw new Error('Code is required');
        }
        
        // 检测语言类型
        const detectedLanguage = language || AnalyzerFactory.detectLanguage(filename || '', code);
        
        // 创建分析器
        const analyzer = AnalyzerFactory.getAnalyzer(detectedLanguage);
        
        // 执行分析
        const result = analyzer.analyze(code);
        
        const response: WorkerResponse = {
          id,
          type: 'PARSE_COMPLETE',
          result
        };
        
        self.postMessage(response);
        break;
      }
      
      default:
        throw new Error(`Unknown message type: ${type}`);
    }
  } catch (error) {
    const errorResponse: WorkerResponse = {
      id,
      type: 'PARSE_ERROR',
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
    
    self.postMessage(errorResponse);
  }
};