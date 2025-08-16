// detectors/SQLInjectionDetector.ts
import { BaseSQLDetector } from './BaseDetector';

/**
 * SQL注入基础检测（字符串拼接等问题）
 */
export class SQLInjectionDetector extends BaseSQLDetector {
  type = 'sql_injection';
  
  protected getPatterns() {
    return [
      {
        pattern: /['"`]\s*\+\s*[^'"`]+\s*\+\s*['"`]/g,
        type: 'string_concatenation_sql',
        message: '使用字符串拼接构建SQL查询可能导致SQL注入',
        suggestion: '使用参数化查询或预处理语句',
        severity: 'critical' as const
      },
      {
        pattern: /\$\{[^}]*\}.*(?:SELECT|INSERT|UPDATE|DELETE|DROP|CREATE)/gi,
        type: 'template_literal_sql',
        message: '在模板字符串中直接插入变量构建SQL可能导致注入',
        suggestion: '使用参数化查询替代模板字符串拼接',
        severity: 'critical' as const
      },
      {
        pattern: /(?:SELECT|INSERT|UPDATE|DELETE|DROP|CREATE).*['"`]\s*\+/gi,
        type: 'sql_string_concat',
        message: 'SQL语句中使用字符串拼接可能导致注入攻击',
        suggestion: '使用ORM或参数化查询',
        severity: 'critical' as const
      },
      {
        pattern: /\.query\s*\(\s*['"`][^'"`]*['"`]\s*\+/g,
        type: 'query_concatenation',
        message: '数据库查询方法中使用字符串拼接',
        suggestion: '使用参数化查询方法',
        severity: 'critical' as const
      }
    ];
  }
}