import type { SecurityIssue, MemoryIssueDetector } from '@/services/analyzers/SecurityChecker/types/analysis';

export class ConnectionDetector implements MemoryIssueDetector {
  private detectorType = 'connection';

  detect(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    
    // 检测WebSocket连接
    const websocketIssues = this.detectWebSocketIssues(code);
    issues.push(...websocketIssues);
    
    // 检测XMLHttpRequest
    const xhrIssues = this.detectXHRIssues(code);
    issues.push(...xhrIssues);
    
    return issues;
  }

  private detectWebSocketIssues(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');
    
    // 查找所有WebSocket创建
    const websocketPattern = /new\s+WebSocket\s*\(/g;
    
    // 移除注释后检查是否有close调用
    const codeWithoutComments = this.removeComments(code);
    const closePattern = /\.close\s*\(/g;
    const hasClose = closePattern.test(codeWithoutComments);
    
    lines.forEach((line, index) => {
      if (websocketPattern.test(line)) {
        if (!hasClose) {
          issues.push({
            type: 'websocket_not_closed',
            severity: 'medium',
            message: `第${index + 1}行: 创建WebSocket连接但在代码中未找到对应的close()调用`,
            suggestion: '确保在适当的时机（如组件卸载、页面离开等）调用WebSocket.close()关闭连接'
          });
        }
      }
    });
    
    return issues;
  }

  private detectXHRIssues(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');
    
    // 查找所有XMLHttpRequest创建
    const xhrPattern = /new\s+XMLHttpRequest\s*\(/g;
    
    // 移除注释后检查是否有abort调用
    const codeWithoutComments = this.removeComments(code);
    const abortPattern = /\.abort\s*\(/g;
    const hasAbort = abortPattern.test(codeWithoutComments);
    
    lines.forEach((line, index) => {
      if (xhrPattern.test(line)) {
        // 只有在组件环境中才需要检查abort
        if (this.shouldCheckXHRAbort(code) && !hasAbort) {
          issues.push({
            type: 'xhr_not_aborted',
            severity: 'low',
            message: `第${index + 1}行: 创建XMLHttpRequest但可能需要在某些情况下中止请求`,
            suggestion: '如果在组件中使用，请在组件卸载时调用xhr.abort()中止未完成的请求'
          });
        }
      }
    });
    
    return issues;
  }

  private shouldCheckXHRAbort(code: string): boolean {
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
