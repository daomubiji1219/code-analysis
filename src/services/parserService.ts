import { AnalyzerFactory } from '@/services/analyzers/AnalyzerFactory';
import type { TSAnalysisResult, JSAnalysisResult, SupportedLanguage } from '../types/analysis';

export class ParserService {

  /**
   * 统一解析入口，自动选择对应的解析器
   * @param code 待解析代码
   * @param language 代码语言（可选，会自动检测）
   * @param filename 文件名（可选，用于语言检测）
   * @returns 解析结果
   */
  async parseCode(
    code: string, 
    language?: SupportedLanguage,
    filename?: string
  ): Promise<TSAnalysisResult | JSAnalysisResult> {
    // 自动检测语言类型
    const detectedLanguage = language || AnalyzerFactory.detectLanguage(code, filename);
    // 获取对应的分析器并执行分析
    const analyzer = AnalyzerFactory.getAnalyzer(detectedLanguage);
    return analyzer.analyze(code) as TSAnalysisResult | JSAnalysisResult;
  }

  /**
   * 根据文件扩展名解析代码
   */
  async parseFile(code: string, filename: string): Promise<TSAnalysisResult | JSAnalysisResult> {
    const analyzer = AnalyzerFactory.getAnalyzerByExtension(filename);
    return analyzer.analyze(code) as TSAnalysisResult | JSAnalysisResult;
  }

  /**
   * 获取解析器支持的语言列表
   * @returns 支持的语言数组
   */
  getSupportedLanguages(): SupportedLanguage[] {
    return AnalyzerFactory.getSupportedLanguages();
  }

  /**
   * 获取支持的文件扩展名
   */
  getSupportedExtensions(): string[] {
    return AnalyzerFactory.getSupportedExtensions();
  }
}