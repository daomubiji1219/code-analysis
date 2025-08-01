import type { FunctionInfo} from '@/types/analysis';
import type { JSAnalysisResult, TSAnalysisResult } from '@/types/analysis';




export interface AnalysisResult {
  cyclomaticComplexity: number;
  cognitiveComplexity: number;
  functions: FunctionInfo[];
  maintainabilityIndex: number;
  errors: string[];
  [key: string]: unknown; // 允许扩展字段
}

export abstract class BaseAnalyzer {
  // ==================== 核心抽象方法 ====================
  
  /**
   * 主要分析入口 - 解析代码的抽象方法
   * @param code 待解析的代码
   * @returns 解析结果
   */
  abstract analyze(code: string):  JSAnalysisResult | TSAnalysisResult;

  /**
   * 获取语言名称
   */
  abstract getLanguageName(): string;

  /**
   * 获取支持的文件扩展名
   */
  abstract getSupportedExtensions(): string[];

  // 注释：以下模板方法当前未被使用
  // /**
  //  * 通用的分析流程模板方法
  //  * @param code 代码字符串
  //  * @returns 标准化的分析结果
  //  */
  // protected executeAnalysis(code: string): AnalysisResult | JSAnalysisResult | TSAnalysisResult {
  //   // 通用的预处理逻辑
  //   const preprocessedCode = this.preprocessCode(code);
  //   
  //   // 调用具体实现的分析方法
  //   const result = this.analyze(preprocessedCode);
  //   
  //   // 通用的后处理逻辑
  //   return this.postprocessResult(result);
  // }

  // /**
  //  * 代码预处理（可被子类重写）
  //  */
  // protected preprocessCode(code: string): string {
  //   return code.trim();
  // }

  // /**
  //  * 结果后处理（可被子类重写）
  //  */
  // protected postprocessResult(result: AnalysisResult | JSAnalysisResult | TSAnalysisResult): AnalysisResult | JSAnalysisResult | TSAnalysisResult {
  //   return {
  //     ...result,
  //     timestamp: Date.now()
  //   };
  // }
}