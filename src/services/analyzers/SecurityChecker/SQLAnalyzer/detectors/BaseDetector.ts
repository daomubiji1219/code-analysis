// SQLIssueDetector.ts
import type { SecurityIssue } from '@/services/analyzers/SecurityChecker/types/analysis';

/**
 * SQL注入检测接口，定义所有检测器的标准方法
 */
export interface SQLIssueDetector {
  type: string;
  detect(code: string): SecurityIssue[];
}

/**
 * SQL检测基类，实现公共检测逻辑
 */
export abstract class BaseSQLDetector implements SQLIssueDetector {
  abstract type: string;
  
  /**
   * 检测代码中的安全问题（模板方法）
   * @param code 待检测代码
   * @returns 安全问题数组
   */
  detect(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');
    const patterns = this.getPatterns();
    
    lines.forEach((line, index) => {
      patterns.forEach(({ pattern, type, message, suggestion, severity }) => {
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
  
  /**
   * 子类需实现此方法，返回特定检测模式
   */
  protected abstract getPatterns(): Array<{
    pattern: RegExp;
    type: string;
    message: string;
    suggestion: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
  }>;
}