import type { SecurityIssue } from '@/types/analysis';

export class MemoryChecker {
  /**
   * 检测内存泄漏风险
   * @param code 代码字符串
   * @returns 安全问题数组
   */
  static checkMemoryLeaks(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');

    // 内存泄漏风险模式
    const memoryLeakPatterns = [
      {
        pattern: /addEventListener\s*\([^)]*\)(?!.*removeEventListener)/g,
        type: 'event_listener_not_removed',
        message: '添加事件监听器但未移除可能导致内存泄漏',
        suggestion: '确保在适当时机调用removeEventListener'
      },
      {
        pattern: /setInterval\s*\([^)]*\)(?!.*clearInterval)/g,
        type: 'interval_not_cleared',
        message: '使用setInterval但未清除可能导致内存泄漏',
        suggestion: '使用clearInterval清除定时器'
      },
      {
        pattern: /setTimeout\s*\([^)]*\)(?!.*clearTimeout)/g,
        type: 'timeout_not_cleared',
        message: '使用setTimeout但未清除可能导致内存泄漏',
        suggestion: '在组件卸载时使用clearTimeout清除定时器'
      },
      {
        pattern: /new\s+WebSocket\s*\([^)]*\)(?!.*\.close\(\))/g,
        type: 'websocket_not_closed',
        message: '创建WebSocket连接但未关闭',
        suggestion: '确保在适当时机调用WebSocket.close()'
      },
      {
        pattern: /new\s+XMLHttpRequest\s*\(\)(?!.*\.abort\(\))/g,
        type: 'xhr_not_aborted',
        message: '创建XMLHttpRequest但未中止可能导致内存泄漏',
        suggestion: '在组件卸载时调用xhr.abort()'
      }
    ];

    lines.forEach((line, index) => {
      memoryLeakPatterns.forEach(({ pattern, type, message, suggestion }) => {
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
   * 检测DOM引用泄漏
   * @param code 代码字符串
   * @returns 安全问题数组
   */
  static checkDOMReferences(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');

    const domRefPatterns = [
      {
        pattern: /let\s+\w+\s*=\s*document\.getElementById|const\s+\w+\s*=\s*document\.getElementById/g,
        type: 'dom_element_reference',
        message: '存储DOM元素引用可能导致内存泄漏',
        suggestion: '避免长期持有DOM元素引用，使用时再获取'
      },
      {
        pattern: /\.innerHTML\s*=\s*['"`][^'"`]*<.*>[^'"`]*['"`]/g,
        type: 'large_html_assignment',
        message: '大量HTML内容赋值可能导致内存问题',
        suggestion: '考虑分批处理或使用文档片段'
      },
      {
        pattern: /new\s+MutationObserver\s*\([^)]*\)(?!.*\.disconnect\(\))/g,
        type: 'mutation_observer_not_disconnected',
        message: '创建MutationObserver但未断开连接',
        suggestion: '在适当时机调用observer.disconnect()'
      }
    ];

    lines.forEach((line, index) => {
      domRefPatterns.forEach(({ pattern, type, message, suggestion }) => {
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
   * 检测闭包相关的内存泄漏
   * @param code 代码字符串
   * @returns 安全问题数组
   */
  static checkClosureLeaks(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');

    const closurePatterns = [
      {
        pattern: /function\s*\([^)]*\)\s*\{[^}]*return\s+function/g,
        type: 'nested_function_closure',
        message: '嵌套函数可能创建闭包导致内存泄漏',
        suggestion: '确保外部变量在不需要时被清理'
      },
      {
        pattern: /\w+\s*=\s*\([^)]*\)\s*=>\s*\{[^}]*\w+\s*=.*\}/g,
        type: 'arrow_function_closure',
        message: '箭头函数闭包可能持有外部变量引用',
        suggestion: '避免在闭包中持有大对象的引用'
      }
    ];

    lines.forEach((line, index) => {
      closurePatterns.forEach(({ pattern, type, message, suggestion }) => {
        if (pattern.test(line)) {
          issues.push({
            type,
            severity: 'low',
            message: `第${index + 1}行: ${message}`,
            suggestion
          });
        }
      });
    });

    return issues;
  }

  /**
   * 检测大对象和数组操作
   * @param code 代码字符串
   * @returns 安全问题数组
   */
  static checkLargeObjectOperations(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');

    const largeObjectPatterns = [
      {
        pattern: /new\s+Array\s*\(\s*\d{4,}\s*\)/g,
        type: 'large_array_creation',
        message: '创建大数组可能导致内存问题',
        suggestion: '考虑分批处理或使用流式处理'
      },
      {
        pattern: /\.push\s*\([^)]*\).*for\s*\(/g,
        type: 'array_push_in_loop',
        message: '在循环中频繁push可能导致内存问题',
        suggestion: '预分配数组大小或使用其他数据结构'
      },
      {
        pattern: /JSON\.parse\s*\([^)]*\).*length\s*>\s*\d{4,}/g,
        type: 'large_json_parse',
        message: '解析大JSON对象可能导致内存峰值',
        suggestion: '考虑流式解析或分块处理'
      }
    ];

    lines.forEach((line, index) => {
      largeObjectPatterns.forEach(({ pattern, type, message, suggestion }) => {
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
   * 执行完整的内存泄漏检测
   * @param code 代码字符串
   * @returns 所有内存相关的安全问题
   */
  static analyze(code: string): SecurityIssue[] {
    return [
      ...this.checkMemoryLeaks(code),
      ...this.checkDOMReferences(code),
      ...this.checkClosureLeaks(code),
      ...this.checkLargeObjectOperations(code)
    ];
  }
}