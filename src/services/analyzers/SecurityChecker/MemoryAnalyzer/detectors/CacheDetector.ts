import type { SecurityIssue, MemoryIssueDetector } from '@/services/analyzers/SecurityChecker/types/analysis';

export class CacheDetector implements MemoryIssueDetector {
  private detectorType = 'cache';

  detect(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    
    // 检测静态缓存对象泄漏
    const staticCacheIssues = this.detectStaticCacheLeaks(code);
    issues.push(...staticCacheIssues);
    
    // 检测全局变量泄漏
    const globalVarIssues = this.detectGlobalVariableLeaks(code);
    issues.push(...globalVarIssues);
    
    // 检测无限增长的缓冲区
    const bufferIssues = this.detectUnboundedBuffers(code);
    issues.push(...bufferIssues);
    
    return issues;
  }

  private detectStaticCacheLeaks(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');
    
    // 查找静态缓存对象
    const staticCachePattern = /private\s+static\s+cache:\s*\{[^}]*\}\s*=\s*\{\}/g;
    const cacheAssignPattern = /\w+\.cache\[.*\]\s*=/g;
    const clearCachePattern = /\w+\.cache\s*=\s*\{\}|delete\s+\w+\.cache\[/g;
    
    // 检查是否有静态缓存和赋值操作
    const hasStaticCache = staticCachePattern.test(code);
    const hasCacheAssign = cacheAssignPattern.test(code);
    // 移除注释后检查清理操作
    const codeWithoutComments = this.removeComments(code);
    const hasClearCache = clearCachePattern.test(codeWithoutComments);
    
    if (hasStaticCache && hasCacheAssign && !hasClearCache) {
      lines.forEach((line, index) => {
        if (/\w+\.cache\[.*\]\s*=/.test(line)) {
          // 检查是否在循环中或者创建大对象
          if (this.isInLoop(code, index) || this.containsLargeObjectCreation(line)) {
            issues.push({
              type: 'static_cache_leak',
              severity: 'high',
              message: `第${index + 1}行: 静态缓存对象持续增长可能导致内存泄漏`,
              suggestion: '提供缓存清理机制，如定期清理、LRU策略或设置缓存大小限制'
            });
          }
        }
      });
    }
    
    return issues;
  }

  private detectGlobalVariableLeaks(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');
    
    // 查找全局变量赋值模式
    const globalVarPattern = /\(window\s+as\s+any\)\[.*\]\s*=|window\[.*\]\s*=/g;
    
    lines.forEach((line, index) => {
      if (globalVarPattern.test(line)) {
        // 检查是否赋值大对象
        if (this.containsLargeObjectCreation(line)) {
          issues.push({
            type: 'global_variable_leak',
            severity: 'high',
            message: `第${index + 1}行: 全局变量持有大对象可能导致内存泄漏`,
            suggestion: '避免在全局作用域存储大对象，或确保在不需要时清理全局变量'
          });
        }
      }
    });
    
    return issues;
  }

  private detectUnboundedBuffers(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');
    
    // 查找缓冲区push操作
    const bufferPushPattern = /this\.buffer\.push\s*\(|buffer\.push\s*\(/g;
    const bufferClearPattern = /this\.buffer\s*=\s*\[\]|buffer\s*=\s*\[\]|this\.buffer\.length\s*=\s*0/g;
    
    // 检查是否有缓冲区操作但没有清理
    const hasBufferPush = bufferPushPattern.test(code);
    // 移除注释后检查清理操作
    const codeWithoutComments = this.removeComments(code);
    const hasBufferClear = bufferClearPattern.test(codeWithoutComments);
    
    if (hasBufferPush && !hasBufferClear) {
      lines.forEach((line, index) => {
        if (/this\.buffer\.push\s*\(|buffer\.push\s*\(/.test(line)) {
          issues.push({
            type: 'unbounded_buffer_growth',
            severity: 'medium',
            message: `第${index + 1}行: 缓冲区持续增长但没有清理机制`,
            suggestion: '实现缓冲区大小限制或定期清理机制，防止无限增长'
          });
          return; // 只报告第一个发现的问题
        }
      });
    }
    
    return issues;
  }

  private containsLargeObjectCreation(line: string): boolean {
    // 检查是否包含大数组或大对象创建
    const largeArrayPattern = /new\s+Array\s*\(\s*\d{4,}\s*\)/;
    const fillPattern = /\.fill\s*\(/;
    const forLoopPattern = /for\s*\(.*\d{4,}/;
    
    return largeArrayPattern.test(line) || 
           (line.includes('Array') && fillPattern.test(line)) ||
           forLoopPattern.test(line);
  }

  private isInLoop(code: string, lineIndex: number): boolean {
    const lines = code.split('\n');
    
    // 向上查找是否在循环中
    for (let i = lineIndex; i >= 0; i--) {
      const line = lines[i];
      if (/for\s*\(/.test(line) || /while\s*\(/.test(line)) {
        return true;
      }
      // 如果遇到函数或类定义，停止查找
      if (/function\s+\w+|class\s+\w+/.test(line)) {
        break;
      }
    }
    
    return false;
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