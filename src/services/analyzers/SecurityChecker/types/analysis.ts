export interface SecurityIssue {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  suggestion: string;
}

export interface MemoryIssueDetector {
  detect(code: string): SecurityIssue[];
  getType(): string;
}

export interface SQLIssueDetector {
  type: string;
  detect(code: string): SecurityIssue[];
}

export interface XssIssueDetector {
  type: string;
  detect(code: string): SecurityIssue[];
}