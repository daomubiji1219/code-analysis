import type { SecurityIssue } from '@/types/analysis';

export class SQLInjectionChecker {
  /**
   * 检测SQL注入漏洞
   * @param code 代码字符串
   * @returns 安全问题数组
   */
  static checkSQLInjection(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');

    // 危险的SQL拼接模式
    const sqlInjectionPatterns = [
      {
        pattern: /['"`]\s*\+\s*[^'"`]+\s*\+\s*['"`]/g,
        type: 'string_concatenation_sql',
        message: '使用字符串拼接构建SQL查询可能导致SQL注入',
        suggestion: '使用参数化查询或预处理语句'
      },
      {
        pattern: /\$\{[^}]*\}.*(?:SELECT|INSERT|UPDATE|DELETE|DROP|CREATE)/gi,
        type: 'template_literal_sql',
        message: '在模板字符串中直接插入变量构建SQL可能导致注入',
        suggestion: '使用参数化查询替代模板字符串拼接'
      },
      {
        pattern: /(?:SELECT|INSERT|UPDATE|DELETE|DROP|CREATE).*['"`]\s*\+/gi,
        type: 'sql_string_concat',
        message: 'SQL语句中使用字符串拼接可能导致注入攻击',
        suggestion: '使用ORM或参数化查询'
      },
      {
        pattern: /\.query\s*\(\s*['"`][^'"`]*['"`]\s*\+/g,
        type: 'query_concatenation',
        message: '数据库查询方法中使用字符串拼接',
        suggestion: '使用参数化查询方法'
      }
    ];

    lines.forEach((line, index) => {
      sqlInjectionPatterns.forEach(({ pattern, type, message, suggestion }) => {
        if (pattern.test(line)) {
          issues.push({
            type,
            severity: 'critical',
            message: `第${index + 1}行: ${message}`,
            suggestion
          });
        }
      });
    });

    return issues;
  }

  /**
   * 检测不安全的数据库操作
   * @param code 代码字符串
   * @returns 安全问题数组
   */
  static checkUnsafeDBOperations(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');

    const unsafePatterns = [
      {
        pattern: /\.exec\s*\(\s*['"`][^'"`]*['"`]\s*\+/g,
        type: 'exec_concatenation',
        message: '使用exec方法执行拼接的SQL语句',
        suggestion: '使用参数化的exec方法'
      },
      {
        pattern: /eval\s*\(.*(?:SELECT|INSERT|UPDATE|DELETE)/gi,
        type: 'eval_sql',
        message: '使用eval执行SQL相关代码极其危险',
        suggestion: '完全避免使用eval，使用安全的数据库操作方法'
      },
      {
        pattern: /new\s+Function\s*\(.*(?:SELECT|INSERT|UPDATE|DELETE)/gi,
        type: 'function_constructor_sql',
        message: '使用Function构造器执行SQL相关代码',
        suggestion: '避免动态生成SQL代码'
      }
    ];

    lines.forEach((line, index) => {
      unsafePatterns.forEach(({ pattern, type, message, suggestion }) => {
        if (pattern.test(line)) {
          issues.push({
            type,
            severity: 'critical',
            message: `第${index + 1}行: ${message}`,
            suggestion
          });
        }
      });
    });

    return issues;
  }

  /**
   * 检测缺少输入验证的数据库操作
   * @param code 代码字符串
   * @returns 安全问题数组
   */
  static checkInputValidation(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');

    const validationPatterns = [
      {
        pattern: /(?:req\.body|req\.params|req\.query)\.[^\s]*.*(?:SELECT|INSERT|UPDATE|DELETE)/gi,
        type: 'direct_user_input_sql',
        message: '直接使用用户输入构建SQL查询',
        suggestion: '对用户输入进行验证和清理后再使用'
      },
      {
        pattern: /process\.argv.*(?:SELECT|INSERT|UPDATE|DELETE)/gi,
        type: 'command_line_input_sql',
        message: '直接使用命令行参数构建SQL查询',
        suggestion: '验证和清理命令行输入'
      }
    ];

    lines.forEach((line, index) => {
      validationPatterns.forEach(({ pattern, type, message, suggestion }) => {
        if (pattern.test(line)) {
          issues.push({
            type,
            severity: 'high',
            message: `第${index + 1}行: ${message}`,
            suggestion
          });
        }
      });
    });

    return issues;
  }

  /**
   * 执行完整的SQL注入检测
   * @param code 代码字符串
   * @returns 所有SQL注入相关的安全问题
   */
  static analyze(code: string): SecurityIssue[] {
    return [
      ...this.checkSQLInjection(code),
      ...this.checkUnsafeDBOperations(code),
      ...this.checkInputValidation(code)
    ];
  }
}