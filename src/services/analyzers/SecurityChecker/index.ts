// import { XssChecker } from './XssChecker';
// import { SQLInjectionChecker } from './SQLInjection';
// import { MemoryChecker } from './MemoryChecker';
import { MemoryAnalyzer } from '@/services/analyzers/SecurityChecker/MemoryAnalyzer/MemoryAnalyzer';
import { XssAnalyzer } from '@/services/analyzers/SecurityChecker/XSSAnalyzer/XSSAnalyzer';
import { SQLAnalyzer } from '@/services/analyzers/SecurityChecker/SQLAnalyzer/SQLAnalyzer';
import type { SecurityIssue } from '@/types/analysis';

/**
 * 统一的安全检测器
 * 整合XSS、SQL注入和内存泄漏检测功能
 */
export class SecurityChecker {
  private static  MemoryChecker = new MemoryAnalyzer();
  private static XssChecker = new XssAnalyzer();
  private static SQLChecker = new SQLAnalyzer();
  /**
   * 执行完整的安全检测
   * @param code 代码字符串
   * @returns 所有安全问题的汇总
   */
  static analyze(code: string): SecurityIssue[] {
    const allIssues: SecurityIssue[] = [];
    try {
      // XSS检测
      const xssIssues = SecurityChecker.XssChecker.analyze(code);
      allIssues.push(...xssIssues);

      // SQL注入检测
      const sqlIssues = SecurityChecker.SQLChecker.analyze(code);
      allIssues.push(...sqlIssues);

      // 内存泄漏检测
      const memoryIssues = SecurityChecker.MemoryChecker.analyze(code);
      allIssues.push(...memoryIssues);

    } catch (error) {
      console.error('安全检测过程中发生错误:', error);
      allIssues.push({
        type: 'security_analysis_error',
        severity: 'medium',
        message: '安全检测过程中发生错误',
        suggestion: '请检查代码格式是否正确'
      });
    }

    return allIssues;
  }

  /**
   * 按严重程度分类安全问题
   * @param issues 安全问题数组
   * @returns 按严重程度分类的问题
   */
  static categorizeIssues(issues: SecurityIssue[]) {
    return {
      critical: issues.filter(issue => issue.severity === 'critical'),
      high: issues.filter(issue => issue.severity === 'high'),
      medium: issues.filter(issue => issue.severity === 'medium'),
      low: issues.filter(issue => issue.severity === 'low')
    };
  }

  /**
   * 获取安全评分
   * @param issues 安全问题数组
   * @returns 0-100的安全评分，100为最安全
   */
  static getSecurityScore(issues: SecurityIssue[]): number {
    if (issues.length === 0) return 100;

    const weights = {
      critical: 25,
      high: 15,
      medium: 8,
      low: 3
    };

    const totalDeduction = issues.reduce((sum, issue) => {
      return sum + (weights[issue.severity] || 0);
    }, 0);

    return Math.max(0, 100 - totalDeduction);
  }
}

// 导出各个检测器
export { MemoryAnalyzer, XssAnalyzer, SQLAnalyzer };
