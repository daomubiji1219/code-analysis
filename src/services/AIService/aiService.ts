// AI服务模块 - 调用DeepSeek API进行代码检测

// DeepSeek API响应接口
interface DeepSeekResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message?: {
      role: string;
      content: string;
    };
    text?: string;
    logprobs: Record<string, unknown> | null;
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
    prompt_tokens_details?: {
      cached_tokens: number;
    };
    prompt_cache_hit_tokens?: number;
    prompt_cache_miss_tokens?: number;
  };
  system_fingerprint: string;
}

export interface AIAnalysisRequest {
  code: string;
  language?: string;
  analysisType?: 'security' | 'quality' | 'performance' | 'all';
}

export interface AIAnalysisResponse {
  success: boolean;
  data?: {
    suggestions: AISuggestion[];
    score: number;
    summary: string;
  };
  error?: string;
}

export interface AISuggestion {
  type: 'security' | 'quality' | 'performance' | 'style';
  severity: 'low' | 'medium' | 'high' | 'critical';
  line?: number;
  message: string;
  suggestion: string;
  code?: string;
}

export class AIService {
  private apiKey: string | null = 'sk-76505256423a47af86c96269ead40c03';
  private apiEndpoint = 'http://localhost:3000/api/deepseek';
  private model = 'deepseek-chat'; // 默认使用DeepSeek模型
  private readonly timeout = 60000; // 60秒超时

  /**
   * 调用AI接口分析代码
   * @param request 分析请求参数
   * @returns AI分析结果
   */
  async analyzeCode(request: AIAnalysisRequest): Promise<AIAnalysisResponse> {
    try {
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'system',
              content: 'You are a code review assistant that provides specific, actionable recommendations for improving code quality.'
            },
            {
              role: 'user',
              content: this.buildPrompt(request)
            }
          ],
          temperature: 0.7,
          max_tokens: 1000
        }),
        signal: AbortSignal.timeout(this.timeout)
      });

      if (!response.ok) {
        throw new Error(`HTTP错误: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      return this.parseAIResponse(result);
    } catch (error) {
      console.error('AI分析失败:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '未知错误'
      };
    }
  }

  /**
   * 构建AI分析提示词
   * @param request 分析请求
   * @returns 提示词字符串
   */
  private buildPrompt(request: AIAnalysisRequest): string {
    const { code, language, analysisType } = request;
    
    let prompt = `请分析以下${language || 'JavaScript'}代码，`;
    
    switch (analysisType) {
      case 'security':
        prompt += '重点关注安全漏洞，包括XSS、SQL注入、代码注入等安全问题。';
        break;
      case 'quality':
        prompt += '重点关注代码质量，包括代码结构、可读性、维护性等问题。';
        break;
      case 'performance':
        prompt += '重点关注性能问题，包括算法复杂度、内存使用、性能瓶颈等。';
        break;
      default:
        prompt += '全面分析代码的安全性、质量和性能问题。';
    }
    
    prompt += `\n\n**重要：请严格按照以下JSON格式返回结果，不要添加任何其他文字说明：**

\`\`\`json
{
  "suggestions": [
    {
      "type": "security",
      "severity": "high",
      "line": 10,
      "message": "发现潜在的XSS漏洞",
      "suggestion": "使用适当的输入验证和输出编码",
      "code": "const sanitized = escapeHtml(userInput);"
    }
  ],
  "score": 85,
  "summary": "代码整体质量良好，发现1个安全问题需要修复"
}
\`\`\`

**格式要求：**
1. 必须返回有效的JSON格式
2. suggestions数组中每个对象必须包含type、severity、message、suggestion字段
3. type只能是：security、quality、performance、style之一
4. severity只能是：low、medium、high、critical之一
5. score必须是0-100之间的数字
6. 如果没有发现问题，suggestions数组可以为空，score设为100
7. 不要在JSON外添加任何解释文字`;
    
    prompt += `\n\n**待分析代码：**\n\`\`\`${language}\n${code}\n\`\`\``;
    
    return prompt;
  }

  /**
   * 解析AI返回的响应
   * @param response AI原始响应
   * @returns 标准化的分析结果
   */
  private parseAIResponse(response: DeepSeekResponse): AIAnalysisResponse {
    try {
      // 解析DeepSeek响应
      let analysisData: { suggestions: AISuggestion[]; score?: number; summary?: string };
      if (response.choices && response.choices[0]) {
        // DeepSeek格式响应
        const content = response.choices[0].message?.content || response.choices[0].text;
        
        if (!content) {
          return {
            success: false,
            error: 'AI响应内容为空'
          };
        }
        
        // 尝试多种JSON提取方式
        let jsonStr = '';
        
        // 方式1: 提取```json代码块
        const jsonBlockMatch = content.match(/```json\s*([\s\S]*?)\s*```/);
        if (jsonBlockMatch) {
          jsonStr = jsonBlockMatch[1].trim();
        } else {
          // 方式2: 提取第一个完整的JSON对象
          const jsonObjectMatch = content.match(/{[\s\S]*}/);
          if (jsonObjectMatch) {
            jsonStr = jsonObjectMatch[0];
          } else {
            // 方式3: 尝试从文本中提取结构化信息
            return this.parseTextResponse(content);
          }
        }
        
        // 清理JSON字符串
        jsonStr = this.cleanJsonString(jsonStr);
        analysisData = JSON.parse(jsonStr);
      } else {
        // 直接JSON响应 - 这种情况下response应该包含分析数据
        analysisData = response as unknown as { suggestions: AISuggestion[]; score?: number; summary?: string };
      }
      
      // 验证并返回格式化的响应
      if (analysisData && (analysisData.suggestions || Array.isArray(analysisData))) {
        const suggestions = Array.isArray(analysisData) ? analysisData : (analysisData.suggestions || []);
        return {
          success: true,
          data: {
            suggestions: suggestions,
            score: analysisData.score || this.calculateScore(suggestions),
            summary: analysisData.summary || this.generateSummary(suggestions)
          }
        };
      }
      
      throw new Error('无法解析AI响应格式');
    } catch (error) {
      return {
        success: false,
        error: `响应解析失败: ${error instanceof Error ? error.message : '未知错误'}`
      };
    }
  }

  /**
   * 清理JSON字符串，移除可能导致解析失败的字符
   */
  private cleanJsonString(jsonStr: string): string {
    return jsonStr
      .replace(/\n/g, ' ')  // 替换换行符
      .replace(/\r/g, ' ')  // 替换回车符
      .replace(/\t/g, ' ')  // 替换制表符
      .replace(/\s+/g, ' ') // 合并多个空格
      .replace(/,\s*}/g, '}') // 移除对象末尾的逗号
      .replace(/,\s*]/g, ']') // 移除数组末尾的逗号
      .trim();
  }

  /**
   * 解析文本响应，当无法提取JSON时使用
   */
  private parseTextResponse(content: string): AIAnalysisResponse {
    // 创建一个基本的建议对象
    const suggestion: AISuggestion = {
      type: 'quality',
      severity: 'medium',
      message: '代码分析完成',
      suggestion: content.substring(0, 200) + (content.length > 200 ? '...' : '')
    };

    return {
      success: true,
      data: {
        suggestions: [suggestion],
        score: 75,
        summary: 'AI分析完成，但响应格式需要优化'
      }
    };
  }

  /**
   * 根据建议计算分数
   */
  private calculateScore(suggestions: AISuggestion[]): number {
    if (suggestions.length === 0) return 100;
    
    let totalDeduction = 0;
    suggestions.forEach(suggestion => {
      switch (suggestion.severity) {
        case 'critical': totalDeduction += 20; break;
        case 'high': totalDeduction += 15; break;
        case 'medium': totalDeduction += 10; break;
        case 'low': totalDeduction += 5; break;
      }
    });
    
    return Math.max(0, 100 - totalDeduction);
  }

  /**
   * 生成分析摘要
   */
  private generateSummary(suggestions: AISuggestion[]): string {
    if (suggestions.length === 0) {
      return '代码质量良好，未发现明显问题。';
    }
    
    const severityCount = suggestions.reduce((acc, suggestion) => {
      acc[suggestion.severity] = (acc[suggestion.severity] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const parts = [];
    if (severityCount.critical) parts.push(`${severityCount.critical}个严重问题`);
    if (severityCount.high) parts.push(`${severityCount.high}个高风险问题`);
    if (severityCount.medium) parts.push(`${severityCount.medium}个中等问题`);
    if (severityCount.low) parts.push(`${severityCount.low}个轻微问题`);
    
    return `发现${suggestions.length}个问题：${parts.join('、')}。建议优先处理高风险问题。`;
  }

  /**
   * 检查AI服务是否可用
   * @returns 服务状态
   */
  async checkHealth(): Promise<{ available: boolean; message: string }> {
    try {
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'user',
              content: 'Hello'
            }
          ],
          max_tokens: 10
        }),
        signal: AbortSignal.timeout(5000)
      });
      
      return {
        available: response.ok,
        message: response.ok ? 'DeepSeek AI服务正常' : `服务异常: ${response.status}`
      };
    } catch (error) {
      return {
        available: false,
        message: `DeepSeek AI服务不可用: ${error instanceof Error ? error.message : '未知错误'}`
      };
    }
  }
}

// 导出单例实例
export const aiService = new AIService();