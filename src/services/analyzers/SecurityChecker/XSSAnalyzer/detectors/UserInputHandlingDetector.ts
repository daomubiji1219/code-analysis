// detectors/UserInputHandlingDetector.ts
import { BaseXssDetector } from './BaseAnalyzer';

/**
 * 用户输入处理检测器（检测URL参数等使用风险）
 */
export class UserInputHandlingDetector extends BaseXssDetector {
  type = 'user_input_handling';
  
  protected getPatterns() {
    return [
      {
        pattern: /location\.search|location\.hash|location\.href/g,
        type: 'url_parameter_usage',
        message: '直接使用URL参数可能导致XSS攻击',
        suggestion: '对URL参数进行适当的验证和转义',
        severity: 'medium' as const
      },
      {
        pattern: /window\.name/g,
        type: 'window_name_usage',
        message: '使用window.name可能导致XSS攻击',
        suggestion: '验证和清理window.name的内容',
        severity: 'medium' as const
      }
    ];
  }
}