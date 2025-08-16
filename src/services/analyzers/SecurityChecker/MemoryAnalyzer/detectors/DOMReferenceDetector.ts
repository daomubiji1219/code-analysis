import type { SecurityIssue, MemoryIssueDetector } from '@/services/analyzers/SecurityChecker/types/analysis';

export class DOMReferenceDetector implements MemoryIssueDetector {
  private detectorType = 'dom_reference';

  detect(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    
    // 检测DOM元素引用（按行分析）
    const domRefIssues = this.detectDOMReferenceIssues(code);
    issues.push(...domRefIssues);
    
    // 检测大HTML赋值（按行分析）
    const htmlIssues = this.detectLargeHTMLIssues(code);
    issues.push(...htmlIssues);
    
    // 检测MutationObserver（全文分析）
    const observerIssues = this.detectMutationObserverIssues(code);
    issues.push(...observerIssues);
    
    // 检测DOM元素数组引用泄漏（全文分析）
    const domArrayIssues = this.detectDOMArrayLeaks(code);
    issues.push(...domArrayIssues);
    
    return issues;
  }

  private detectDOMReferenceIssues(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');
    
    const domRefPattern = /let\s+\w+\s*=\s*document\.getElementById|const\s+\w+\s*=\s*document\.getElementById/g;
    
    lines.forEach((line, index) => {
      if (domRefPattern.test(line)) {
        issues.push({
          type: 'dom_element_reference',
          severity: 'medium',
          message: `第${index + 1}行: 存储DOM元素引用可能导致内存泄漏`,
          suggestion: '避免长期持有DOM元素引用，使用时再获取，或确保在适当时机清除引用'
        });
      }
    });
    
    return issues;
  }

  private detectLargeHTMLIssues(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');
    
    const htmlPattern = /\.innerHTML\s*=\s*['"`][^'"`]*<.*>[^'"`]*['"`]/g;
    
    lines.forEach((line, index) => {
      if (htmlPattern.test(line)) {
        // 检查HTML内容长度
        const htmlMatch = line.match(/['"`]([^'"`]*<.*>[^'"`]*)['"`]/);
        if (htmlMatch && htmlMatch[1].length > 200) {
          issues.push({
            type: 'large_html_assignment',
            severity: 'medium',
            message: `第${index + 1}行: 大量HTML内容赋值可能导致内存问题`,
            suggestion: '考虑分批处理、使用文档片段或模板引擎来优化大HTML内容的处理'
          });
        }
      }
    });
    
    return issues;
  }

  private detectMutationObserverIssues(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');
    
    // 查找所有MutationObserver创建
    const observerPattern = /new\s+MutationObserver\s*\(/g;
    const disconnectPattern = /\.disconnect\s*\(/g;
    
    // 检查整个代码中是否有disconnect调用
    const hasDisconnect = disconnectPattern.test(code);
    
    lines.forEach((line, index) => {
      if (observerPattern.test(line)) {
        if (!hasDisconnect) {
          issues.push({
            type: 'mutation_observer_not_disconnected',
            severity: 'medium',
            message: `第${index + 1}行: 创建MutationObserver但在代码中未找到对应的disconnect()调用`,
            suggestion: '确保在适当的时机（如组件卸载、页面离开等）调用observer.disconnect()断开观察器'
          });
        }
      }
    });
    
    return issues;
  }

  private detectDOMArrayLeaks(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    
    // 查找创建DOM元素数组的模式
    const domArrayPattern = /private\s+elements:\s*HTMLElement\[\]|this\.elements\s*=\s*\[\]/g;
    const pushElementPattern = /this\.elements\.push\s*\(/g;
    
    // 移除注释后检查是否有清理操作
    const codeWithoutComments = this.removeComments(code);
    const clearArrayPattern = /this\.elements\s*=\s*\[\]|this\.elements\.length\s*=\s*0/g;
    
    // 检查是否有DOM元素数组操作
    const hasDOMArray = domArrayPattern.test(code);
    const hasPushElement = pushElementPattern.test(code);
    const hasClearArray = clearArrayPattern.test(codeWithoutComments);
    
    if (hasDOMArray && hasPushElement && !hasClearArray) {
      // 查找具体的行号
      const lines = code.split('\n');
      lines.forEach((line, index) => {
        if (/this\.elements\.push\s*\(/.test(line)) {
          issues.push({
            type: 'dom_array_reference_leak',
            severity: 'medium',
            message: `第${index + 1}行: DOM元素被添加到数组但可能没有适当清理`,
            suggestion: '确保在移除DOM元素后也清空数组引用，如：this.elements = [] 或 this.elements.length = 0'
          });
          return; // 只报告第一个发现的问题
        }
      });
    }
    
    return issues;
  }

  private removeComments(code: string): string {
    // 移除单行注释和多行注释
    return code
      .replace(/\/\*[\s\S]*?\*\//g, '') // 移除多行注释
      .replace(/\/\/.*$/gm, ''); // 移除单行注释
  }

  getType(): string {
    return this.detectorType;
  }
}
