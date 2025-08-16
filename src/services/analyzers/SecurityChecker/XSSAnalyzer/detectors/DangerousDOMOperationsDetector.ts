// detectors/DangerousDOMOperationsDetector.ts
import { BaseXssDetector } from './BaseAnalyzer';

/**
 * 危险DOM操作检测器（检测innerHTML等风险）
 */
export class DangerousDOMOperationsDetector extends BaseXssDetector {
  type = 'dangerous_dom_operations';
  
  protected getPatterns() {
    return [
      {
        pattern: /\.innerHTML\s*=\s*[^;]+/g,
        type: 'innerHTML_assignment',
        message: '使用innerHTML可能导致XSS攻击',
        suggestion: '使用textContent或安全的DOM操作方法',
        severity: 'high' as const
      },
      {
        pattern: /document\.write\s*\(/g,
        type: 'document_write',
        message: 'document.write可能导致XSS攻击',
        suggestion: '使用安全的DOM操作方法',
        severity: 'high' as const
      },
      {
        pattern: /eval\s*\(/g,
        type: 'eval_usage',
        message: 'eval函数可能导致代码注入攻击',
        suggestion: '避免使用eval，使用JSON.parse或其他安全方法',
        severity: 'critical' as const
      },
      {
        pattern: /dangerouslySetInnerHTML/g,
        type: 'dangerous_set_inner_html',
        message: 'dangerouslySetInnerHTML可能导致XSS攻击',
        suggestion: '确保内容已经过安全处理或使用安全的渲染方法',
        severity: 'high' as const
      },
      {
        pattern: /\.outerHTML\s*=\s*[^;]+/g,
        type: 'outerHTML_assignment',
        message: '使用outerHTML可能导致XSS攻击',
        suggestion: '使用安全的DOM操作方法',
        severity: 'high' as const
      }
    ];
  }
}