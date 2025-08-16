import type { SecurityIssue, MemoryIssueDetector } from '@/services/analyzers/SecurityChecker/types/analysis';

export class TimerDetector implements MemoryIssueDetector {
  private detectorType = 'timer';

  detect(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    
    // 检测setInterval
    const intervalIssues = this.detectIntervalIssues(code);
    issues.push(...intervalIssues);
    
    // 检测setTimeout
    const timeoutIssues = this.detectTimeoutIssues(code);
    issues.push(...timeoutIssues);
    
    return issues;
  }

  private detectIntervalIssues(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');
    
    // 查找所有setInterval调用
    const intervalPattern = /setInterval\s*\(/g;
    const clearIntervalPattern = /clearInterval\s*\(/g;
    
    // 检查整个代码中是否有clearInterval
    const hasClearInterval = clearIntervalPattern.test(code);
    
    lines.forEach((line, index) => {
      if (intervalPattern.test(line)) {
        // 如果整个代码中没有clearInterval，则报告问题
        if (!hasClearInterval) {
          issues.push({
            type: 'interval_not_cleared',
            severity: 'medium',
            message: `第${index + 1}行: 使用setInterval但在代码中未找到对应的clearInterval调用`,
            suggestion: '确保在适当的时机（如组件卸载、页面离开等）调用clearInterval清除定时器'
          });
        }
      }
    });
    
    return issues;
  }

  private detectTimeoutIssues(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');
    
    // 查找所有setTimeout调用
    const timeoutPattern = /setTimeout\s*\(/g;
    const clearTimeoutPattern = /clearTimeout\s*\(/g;
    
    // 检查整个代码中是否有clearTimeout
    const hasClearTimeout = clearTimeoutPattern.test(code);
    
    lines.forEach((line, index) => {
      if (timeoutPattern.test(line)) {
        // 对于setTimeout，只有在特定情况下才需要清除
        // 比如在组件中使用或者需要取消的场景
        if (this.shouldCheckTimeoutClearing(code) && !hasClearTimeout) {
          issues.push({
            type: 'timeout_not_cleared',
            severity: 'low',
            message: `第${index + 1}行: 使用setTimeout但可能需要在某些情况下清除`,
            suggestion: '如果在组件中使用或需要取消定时器，请在适当时机调用clearTimeout'
          });
        }
      }
    });
    
    return issues;
  }

  private shouldCheckTimeoutClearing(code: string): boolean {
    // 检查是否在React组件、Vue组件或其他需要清理的上下文中
    const componentPatterns = [
      /useEffect\s*\(/,
      /componentDidMount/,
      /componentWillUnmount/,
      /mounted\s*\(/,
      /beforeDestroy/,
      /onUnmounted/
    ];
    
    return componentPatterns.some(pattern => pattern.test(code));
  }

  getType(): string {
    return this.detectorType;
  }
}
