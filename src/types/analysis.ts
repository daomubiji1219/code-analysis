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
  lineCount: number;
  cyclomaticComplexity: number;
  cognitiveComplexity: number;
}

export interface ComplexityReport {
  cyclomaticComplexity: number;
  cognitiveComplexity: number;
  functions: FunctionInfo[];
  maintainabilityIndex: number;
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

export interface AnalysisResult {
  complexity: ComplexityReport;
  quality: CodeSmell[];
  performance: PerformanceIssue[];
  security: SecurityIssue[];
  timestamp: number;
}