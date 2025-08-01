import type { SecurityIssue } from '@/types/analysis';

export class XssChecker {
  /**
   * 检测XSS漏洞
   * @param code 代码字符串
   * @returns 安全问题数组
   */
  static checkXssVulnerabilities(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');

    // 危险的DOM操作模式
    const dangerousPatterns = [
      {
        pattern: /\.innerHTML\s*=\s*[^;]+/g,
        type: 'innerHTML_assignment',
        message: '使用innerHTML可能导致XSS攻击',
        suggestion: '使用textContent或安全的DOM操作方法'
      },
      {
        pattern: /document\.write\s*\(/g,
        type: 'document_write',
        message: 'document.write可能导致XSS攻击',
        suggestion: '使用安全的DOM操作方法'
      },
      {
        pattern: /eval\s*\(/g,
        type: 'eval_usage',
        message: 'eval函数可能导致代码注入攻击',
        suggestion: '避免使用eval，使用JSON.parse或其他安全方法'
      },
      {
        pattern: /dangerouslySetInnerHTML/g,
        type: 'dangerous_set_inner_html',
        message: 'dangerouslySetInnerHTML可能导致XSS攻击',
        suggestion: '确保内容已经过安全处理或使用安全的渲染方法'
      },
      {
        pattern: /\.outerHTML\s*=\s*[^;]+/g,
        type: 'outerHTML_assignment',
        message: '使用outerHTML可能导致XSS攻击',
        suggestion: '使用安全的DOM操作方法'
      }
    ];

    lines.forEach((line, index) => {
      dangerousPatterns.forEach(({ pattern, type, message, suggestion }) => {
        if (pattern.test(line)) {
          issues.push({
            type,
            severity: type === 'eval_usage' ? 'critical' : 'high',
            message: `第${index + 1}行: ${message}`,
            suggestion
          });
        }
      });
    });

    return issues;
  }

  /**
   * 检测用户输入处理相关的XSS风险
   * @param code 代码字符串
   * @returns 安全问题数组
   */
  static checkInputHandling(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');

    const inputPatterns = [
      {
        pattern: /location\.search|location\.hash|location\.href/g,
        type: 'url_parameter_usage',
        message: '直接使用URL参数可能导致XSS攻击',
        suggestion: '对URL参数进行适当的验证和转义'
      },
      {
        pattern: /window\.name/g,
        type: 'window_name_usage',
        message: '使用window.name可能导致XSS攻击',
        suggestion: '验证和清理window.name的内容'
      }
    ];

    lines.forEach((line, index) => {
      inputPatterns.forEach(({ pattern, type, message, suggestion }) => {
        if (pattern.test(line)) {
          issues.push({
            type,
            severity: 'medium',
            message: `第${index + 1}行: ${message}`,
            suggestion
          });
        }
      });
    });

    return issues;
  }

  /**
   * 执行完整的XSS检测
   * @param code 代码字符串
   * @returns 所有XSS相关的安全问题
   */
  static analyze(code: string): SecurityIssue[] {
    return [
      ...this.checkXssVulnerabilities(code),
      ...this.checkInputHandling(code)
    ];
  }
}