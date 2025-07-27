import { AnalyzerFactory } from '@/services/analyzers/AnalyzerFactory';
import type { SupportedLanguage } from '@/types/analysis';

interface ParserMessage {
  type: 'PARSE_CODE';
  payload: {
    code: string;
    language?: SupportedLanguage;
    filename?: string;
  };
}

self.onmessage = function(e: MessageEvent<ParserMessage>) {
  const { type, payload } = e.data;
  
  if (type === 'PARSE_CODE') {
    try {
      // 发送进度更新
      self.postMessage({ type: 'PROGRESS', progress: 20 });
      
      // 自动检测语言并获取分析器
      const language = payload.language || AnalyzerFactory.detectLanguage(payload.code, payload.filename);
      const analyzer = AnalyzerFactory.getAnalyzer(language);
      
      self.postMessage({ type: 'PROGRESS', progress: 50 });
      
      // 执行分析
      const result = analyzer.analyze(payload.code);
      
      self.postMessage({ type: 'PROGRESS', progress: 100 });
      
      // 发送解析结果
      self.postMessage({ 
        type: 'PARSE_COMPLETE', 
        result 
      });
    } catch (error) {
      self.postMessage({ 
        type: 'PARSE_ERROR', 
        error: (error as Error).message
      });
    }
  }
};