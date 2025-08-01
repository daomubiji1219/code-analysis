# AI服务模块使用说明

## 概述

AI服务模块提供了与DeepSeek API集成的代码分析功能，支持安全性、代码质量和性能分析。

## API接口

- **接口地址**: `POST http://localhost:4000/api/deepseek`
- **认证方式**: Bearer Token
- **API密钥**: `sk-76505256423a47af86c96269ead40c03`
- **模型**: `deepseek-chat`
- **超时时间**: 30秒
- **内容类型**: `application/json`

## 功能特性

### 🔒 安全分析
- XSS攻击检测
- SQL注入风险识别
- 代码注入漏洞发现
- 其他安全威胁评估

### 📝 代码质量分析
- 代码结构评估
- 可读性检查
- 维护性分析
- 最佳实践建议

### ⚡ 性能分析
- 算法复杂度评估
- 内存使用优化
- 性能瓶颈识别
- 效率改进建议

## 使用方法

### 基础用法

```typescript
import { aiService } from '@/services/aiService';

// 全面分析
const result = await aiService.analyzeCode({
  code: 'your code here',
  language: 'javascript',
  analysisType: 'all'
});

if (result.success) {
  console.log('评分:', result.data.score);
  console.log('问题数量:', result.data.suggestions.length);
  console.log('分析摘要:', result.data.summary);
}
```

### DeepSeek API 请求格式

实际发送到DeepSeek API的请求格式：

```json
{
  "model": "deepseek-chat",
  "messages": [
    {
      "role": "system",
      "content": "You are a code review assistant that provides specific, actionable recommendations for improving code quality."
    },
    {
      "role": "user",
      "content": "分析以下JavaScript代码的安全性、性能和代码质量..."
    }
  ],
  "temperature": 0.7,
  "max_tokens": 1000
}
```

请求头：
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer sk-76505256423a47af86c96269ead40c03"
}
```

### 安全专项分析

```typescript
const securityResult = await aiService.analyzeCode({
  code: 'your code here',
  language: 'javascript',
  analysisType: 'security'
});
```

### 性能专项分析

```typescript
const performanceResult = await aiService.analyzeCode({
  code: 'your code here',
  language: 'javascript',
  analysisType: 'performance'
});
```

### 代码质量分析

```typescript
const qualityResult = await aiService.analyzeCode({
  code: 'your code here',
  language: 'javascript',
  analysisType: 'quality'
});
```

## 数据结构

### 请求参数 (AIAnalysisRequest)

```typescript
interface AIAnalysisRequest {
  code: string;                                    // 待分析的代码
  language?: string;                               // 编程语言 (默认: javascript)
  analysisType?: 'security' | 'quality' | 'performance' | 'all'; // 分析类型 (默认: all)
}
```

### 响应数据 (AIAnalysisResponse)

```typescript
interface AIAnalysisResponse {
  success: boolean;                                // 请求是否成功
  data?: {
    suggestions: AISuggestion[];                   // 问题建议列表
    score: number;                                 // 评分 (0-100)
    summary: string;                               // 分析摘要
  };
  error?: string;                                  // 错误信息
}
```

### 建议项 (AISuggestion)

```typescript
interface AISuggestion {
  type: 'security' | 'quality' | 'performance' | 'style'; // 问题类型
  severity: 'low' | 'medium' | 'high' | 'critical';       // 严重程度
  line?: number;                                           // 问题行号
  message: string;                                         // 问题描述
  suggestion: string;                                      // 修复建议
  code?: string;                                           // 修复代码示例
}
```

## 健康检查

```typescript
// 检查AI服务是否可用
const health = await aiService.checkHealth();
console.log('服务状态:', health.available ? '可用' : '不可用');
console.log('状态信息:', health.message);
```

## 错误处理

```typescript
try {
  const result = await aiService.analyzeCode({
    code: 'your code here',
    language: 'javascript'
  });
  
  if (result.success) {
    // 处理成功结果
    console.log(result.data);
  } else {
    // 处理业务错误
    console.error('分析失败:', result.error);
  }
} catch (error) {
  // 处理网络或其他异常
  console.error('请求异常:', error);
}
```

## 评分规则

- **基础分数**: 100分
- **严重问题**: -25分
- **高危问题**: -15分
- **中等问题**: -10分
- **低危问题**: -5分

### 评分等级

- **90-100分**: 优秀 ✅
- **70-89分**: 良好 ✅
- **50-69分**: 一般 ⚠️
- **0-49分**: 需要改进 ❌

## 支持的编程语言

- JavaScript
- TypeScript
- Python
- Java
- C/C++
- Go
- Rust
- 其他主流编程语言

## 注意事项

1. **网络依赖**: 需要确保能够访问DeepSeek API服务
2. **超时处理**: 请求超时时间为30秒，复杂代码分析可能需要更长时间
3. **API限制**: 请注意API调用频率限制和配额管理
4. **数据安全**: 代码内容会发送到AI服务，请注意敏感信息保护

## 测试验证

运行测试文件验证功能:

```bash
# 模拟测试 (不依赖真实API)
npx tsx test-ai-mock.ts

# 真实DeepSeek API测试 (需要API服务)
npx tsx test-deepseek-real.ts

# 原始API测试 (旧格式)
npx tsx test-ai-service.ts
```

### 测试结果示例

✅ **成功的测试输出**：
```
=== DeepSeek API 真实调用测试 ===

1. 检查DeepSeek API服务状态:
✅ DeepSeek AI服务正常

3. 执行安全专项分析:
🔒 安全分析完成
🛡️ 安全评分: 40/100
🔍 发现安全问题: 4 个

1. [CRITICAL] SQL注入风险：直接拼接用户输入到SQL查询中
   💡 使用参数化查询或预处理语句

2. [HIGH] XSS风险：直接将未处理的用户输入插入到DOM中
   💡 对用户输入进行HTML转义或使用textContent代替innerHTML
```

## 集成示例

```typescript
// 在现有分析器中集成AI建议
import { aiService } from '@/services/aiService';
import { SecurityChecker } from '@/services/analyzers/SecurityChecker';

class EnhancedAnalyzer {
  async analyzeWithAI(code: string) {
    // 本地分析
    const localResults = SecurityChecker.analyze(code);
    
    // AI分析
    const aiResults = await aiService.analyzeCode({
      code,
      language: 'javascript',
      analysisType: 'all'
    });
    
    // 合并结果
    return {
      local: localResults,
      ai: aiResults.success ? aiResults.data : null,
      combined: {
        totalIssues: localResults.length + (aiResults.data?.suggestions.length || 0),
        aiScore: aiResults.data?.score || 0
      }
    };
  }
}
```

---

**版本**: 1.0.0  
**更新时间**: 2024年1月  
**维护者**: AI Code Reviewer Team