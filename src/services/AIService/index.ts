import {aiService } from '@/services/AIService/aiService';
import type { 
  TSAnalysisResult, 
  JSAnalysisResult, 
  SupportedLanguage, 
  EnhancedAnalysisResult,
  AIAnalysisResult,
  AnalysisResult
} from '@/types/analysis';

/**
 * AI集成服务类
 * 负责处理AI分析的复杂逻辑，包括结果合并、评分计算等
 */
export class AIIntegrationService {
  private enableAI: boolean = true;

  /**
   * 设置AI功能开关
   */
  setAIEnabled(enabled: boolean): void {
    this.enableAI = enabled;
  }

  /**
   * 获取AI功能状态
   */
  isAIEnabled(): boolean {
    return this.enableAI;
  }

  /**
   * 检查AI服务健康状态
   */
  async checkHealth(): Promise<{ available: boolean; message: string }> {
    return aiService.checkHealth();
  }

  /**
   * 为分析结果添加AI增强
   * @param result 本地分析结果
   * @param code 源代码
   * @param language 编程语言
   * @returns 增强后的分析结果
   */
  async enhanceAnalysisResult(
    result: TSAnalysisResult | JSAnalysisResult,
    code: string,
    language: SupportedLanguage
  ): Promise<AnalysisResult> {
    if (!this.enableAI) {
      return {
        analysisResult: result,
        timestamp: Date.now(),
        ai: undefined
      };
    }

    try {
      const aiResult = await this.getAIAnalysis(code, language);
      if (aiResult) {
        return {
          analysisResult: result,
          timestamp: Date.now(),
          ai: aiResult
        };
      }
    } catch (error) {
      console.warn('AI分析失败，继续使用本地分析结果:', error);
    }

    return {
      analysisResult: result,
      timestamp: Date.now(),
      ai: undefined
    };
  }

  /**
   * 执行完整的AI增强分析
   * @param code 源代码
   * @param language 编程语言
   * @param localResult 本地分析结果
   * @returns 增强的分析结果
   */
  async performEnhancedAnalysis(
    code: string,
    language: SupportedLanguage,
    localResult: TSAnalysisResult | JSAnalysisResult
  ): Promise<EnhancedAnalysisResult> {
    const aiResult = await this.getAIAnalysis(code, language);
    
    const combined = {
      totalIssues: localResult.codeSmells.length + localResult.security.length + (aiResult?.suggestions.length || 0),
      aiScore: aiResult?.score,
      overallScore: this.calculateOverallScore(localResult, aiResult)
    };

    return {
      local: localResult,
      ai: aiResult || undefined,
      combined
    };
  }

  /**
   * 获取AI分析结果
   * @private
   */
  private async getAIAnalysis(code: string, language: SupportedLanguage): Promise<AIAnalysisResult | null> {
    if (!this.enableAI) {
      return null;
    }

    try {
      const result = await aiService.analyzeCode({
        code,
        language,
        analysisType: 'all'
      });

      if (result.success && result.data) {
        return result.data;
      }
      return null;
    } catch (error) {
      console.warn('AI分析服务调用失败:', error);
      return null;
    }
  }



  /**
   * 计算综合评分
   * @private
   */
  private calculateOverallScore(local: TSAnalysisResult | JSAnalysisResult, ai?: AIAnalysisResult | null): number {
    const localScore = Math.max(0, 100 - (
      local.codeSmells.length * 5 + 
      local.security.length * 10
    ));
    
    const aiScore = ai?.score || localScore;
    
    if (ai) {
      return Math.round(localScore * 0.6 + aiScore * 0.4);
    }
    
    return localScore;
  }


}

// 导出单例实例
export const aiIntegrationService = new AIIntegrationService();

// 默认导出
export default aiIntegrationService;