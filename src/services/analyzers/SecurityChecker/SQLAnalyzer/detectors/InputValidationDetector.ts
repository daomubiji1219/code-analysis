// detectors/InputValidationDetector.ts
import { BaseSQLDetector } from './BaseDetector';

/**
 * 输入验证缺失检测（直接使用用户输入等问题）
 */
export class InputValidationDetector extends BaseSQLDetector {
  type = 'input_validation';
  
  protected getPatterns() {
    return [
      {
        pattern: /(?:req\.body|req\.params|req\.query)\.[^\s]*.*(?:SELECT|INSERT|UPDATE|DELETE)/gi,
        type: 'direct_user_input_sql',
        message: '直接使用用户输入构建SQL查询',
        suggestion: '对用户输入进行验证和清理后再使用',
        severity: 'high' as const
      },
      {
        pattern: /process\.argv.*(?:SELECT|INSERT|UPDATE|DELETE)/gi,
        type: 'command_line_input_sql',
        message: '直接使用命令行参数构建SQL查询',
        suggestion: '验证和清理命令行输入',
        severity: 'high' as const
      }
    ];
  }
}