// src/types/analysis.ts
export interface AnalysisError {
  line: number;
  column: number;
  length: number;
  message: string;
  severity: 'error' | 'warning' | 'info';
}

export interface FunctionInfo {
  name: string;
  startLine: number;
  endLine: number;
  parameters: number;
  cyclomaticComplexity: number;
  cognitiveComplexity: number;
}

export interface ComplexityReport {
  cyclomaticComplexity: number;
  cognitiveComplexity: number;
  functions: FunctionInfo[];
  maintainabilityIndex: number;
  codeSmells: CodeSmell[];
}

export interface CodeSmell {
  type: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
  line: number;
  suggestion: string;
}

export interface PerformanceIssue {
  type: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
  suggestion: string;
}

export interface SecurityIssue {
  type: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  suggestion: string;
}

// AI分析相关接口
export interface AISuggestion {
  type: 'security' | 'quality' | 'performance' | 'style';
  severity: 'low' | 'medium' | 'high' | 'critical';
  line?: number;
  message: string;
  suggestion: string;
  code?: string;
}

export interface AIAnalysisResult {
  suggestions: AISuggestion[];
  score: number; // 0-100评分
  summary: string;
}

export interface EnhancedAnalysisResult {
  local: TSAnalysisResult|JSAnalysisResult; // 本地分析结果
  ai?: AIAnalysisResult; // AI分析结果（可选）
  combined: {
    totalIssues: number;
    aiScore?: number;
    overallScore: number;
  };
}

export interface AnalysisResult {
  analysisResult:TSAnalysisResult | JSAnalysisResult;
  timestamp: number;
  ai?: AIAnalysisResult; // 可选的AI分析结果
}

// 扩展现有类型以支持JavaScript特定分析
export interface JSAnalysisResult extends ComplexityReport {
  esVersion: string; // JavaScript版本信息
  moduleType: 'commonjs' | 'esm' | 'script'; // 模块类型
  errors: string[];
  security: SecurityIssue[];
  wasmUsed?: boolean; // 是否使用了WebAssembly
  // ai?: AIAnalysisResult; // 可选的AI分析结果
}

export interface TSAnalysisResult extends ComplexityReport {
  errors: string[];
  security: SecurityIssue[];
  wasmUsed?: boolean; // 是否使用了WebAssembly
  // ai?: AIAnalysisResult; // 可选的AI分析结果
}

export type SupportedLanguage = 'typescript' | 'javascript' | 'typescriptreact' | 'javascriptreact';

export interface ISyntaxAnalyzer {
  line: number;
  column: number;
  length: number;
  message: string;
  severity: 'error' | 'warning' | 'info';
}

export interface ISecurityAnalyzer {
  type: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  suggestion: string;
}

export interface IQualityAnalyzer {
  type: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
  line: number;
  suggestion: string;
}
