// detectors/UnsafeDBOperationsDetector.ts
import { BaseSQLDetector } from './BaseDetector';

/**
 * 不安全数据库操作检测（exec/eval等危险方法）
 */
export class UnsafeDBOperationsDetector extends BaseSQLDetector {
  type = 'unsafe_db_operations';
  
  protected getPatterns() {
    return [
      {
        pattern: /\.exec\s*\(\s*['"`][^'"`]*['"`]\s*\+/g,
        type: 'exec_concatenation',
        message: '使用exec方法执行拼接的SQL语句',
        suggestion: '使用参数化的exec方法',
        severity: 'critical' as const
      },
      {
        pattern: /eval\s*\(.*(?:SELECT|INSERT|UPDATE|DELETE)/gi,
        type: 'eval_sql',
        message: '使用eval执行SQL相关代码极其危险',
        suggestion: '完全避免使用eval，使用安全的数据库操作方法',
        severity: 'critical' as const   
      },
      {
        pattern: /new\s+Function\s*\(.*(?:SELECT|INSERT|UPDATE|DELETE)/gi,
        type: 'function_constructor_sql',
        message: '使用Function构造器执行SQL相关代码',
        suggestion: '避免动态生成SQL代码',
        severity: 'critical' as const
      }
    ];
  }
}