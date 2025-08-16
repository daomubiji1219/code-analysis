import type { SecurityIssue, MemoryIssueDetector } from '@/services/analyzers/SecurityChecker/types/analysis';

export class EventListenerDetector implements MemoryIssueDetector {
  private detectorType = 'event_listener';

  detect(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');
    
    // 查找所有addEventListener调用
    const addListenerPattern = /addEventListener\s*\(/g;
    const removeListenerPattern = /removeEventListener\s*\(/g;
    
    // 检查整个代码中是否有removeEventListener
    const hasRemoveListener = removeListenerPattern.test(code);
    
    lines.forEach((line, index) => {
      if (addListenerPattern.test(line)) {
        // 如果整个代码中没有removeEventListener，则报告问题
        if (!hasRemoveListener) {
          issues.push({
            type: 'event_listener_not_removed',
            severity: 'medium',
            message: `第${index + 1}行: 添加事件监听器但在代码中未找到对应的removeEventListener调用`,
            suggestion: '确保在适当的时机（如组件卸载、页面离开等）调用removeEventListener移除事件监听器'
          });
        }
      }
    });
    
    return issues;
  }

  getType(): string {
    return this.detectorType;
  }
}
