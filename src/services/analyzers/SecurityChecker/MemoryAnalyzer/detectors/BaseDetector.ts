import type { SecurityIssue, MemoryIssueDetector } from '@/services/analyzers/SecurityChecker/types/analysis';

export abstract class BaseDetector implements MemoryIssueDetector {
  protected abstract patterns: Array<{
    pattern: RegExp;
    type: string;
    message: string;
    suggestion: string;
    severity: 'low' | 'medium' | 'high';
  }>;
  
  protected abstract detectorType: string;

  detect(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');//将代码拆分成行数组

    lines.forEach((line, index) => {
      this.patterns.forEach(({ pattern, type, message, suggestion, severity }) => {
        if (pattern.test(line)) {
          issues.push({
            type,
            severity,
            message: `第${index + 1}行: ${message}`,
            suggestion
          });
        }
      });
    });

    return issues;
  }

  getType(): string {
    return this.detectorType;
  }
}
