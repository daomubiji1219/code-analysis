import type { SecurityIssue, MemoryIssueDetector } from '@/services/analyzers/SecurityChecker/types/analysis';

export class ClosureDetector implements MemoryIssueDetector {
  private detectorType = 'closure';

  detect(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    
    // 检测返回函数的闭包
    const returnFunctionIssues = this.detectReturnFunctionClosures(code);
    issues.push(...returnFunctionIssues);
    
    // 检测大对象闭包引用
    const largeObjectClosureIssues = this.detectLargeObjectClosures(code);
    issues.push(...largeObjectClosureIssues);
    
    return issues;
  }

  private detectReturnFunctionClosures(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    // const lines = code.split('\n');
    
    // 查找返回函数的模式
    const returnFunctionPattern = /function\s+\w+\s*\([^)]*\)\s*\{[\s\S]*?return\s+function/g;
    const arrowReturnPattern = /const\s+\w+\s*=\s*\([^)]*\)\s*=>\s*\{[\s\S]*?return\s+function/g;
    
    let match;
    
    // 检测function声明返回函数
    while ((match = returnFunctionPattern.exec(code)) !== null) {
      const lineNumber = this.getLineNumber(code, match.index);
      
      // 检查是否包含大对象创建
      if (this.containsLargeObjectCreation(match[0])) {
        issues.push({
          type: 'closure_large_object_leak',
          severity: 'medium',
          message: `第${lineNumber}行: 函数返回闭包可能持有大对象引用导致内存泄漏`,
          suggestion: '确保闭包中的大对象在不需要时能被垃圾回收，避免长期持有引用'
        });
      }
    }
    
    // 检测箭头函数返回函数
    while ((match = arrowReturnPattern.exec(code)) !== null) {
      const lineNumber = this.getLineNumber(code, match.index);
      
      if (this.containsLargeObjectCreation(match[0])) {
        issues.push({
          type: 'closure_large_object_leak',
          severity: 'medium',
          message: `第${lineNumber}行: 箭头函数返回闭包可能持有大对象引用导致内存泄漏`,
          suggestion: '确保闭包中的大对象在不需要时能被垃圾回收，避免长期持有引用'
        });
      }
    }
    
    return issues;
  }

  private detectLargeObjectClosures(code: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = code.split('\n');
    
    // 查找保存闭包函数引用的模式
    const closureAssignPattern = /const\s+\w+\s*=\s*\w+\s*\(\s*\)/g;
    
    lines.forEach((line, index) => {
      if (closureAssignPattern.test(line)) {
        // 检查是否调用了可能返回闭包的函数
        const functionCallMatch = line.match(/const\s+\w+\s*=\s*(\w+)\s*\(\s*\)/);
        if (functionCallMatch) {
          const functionName = functionCallMatch[1];
          
          // 检查该函数是否包含闭包和大对象
          if (this.functionContainsClosureWithLargeObject(code, functionName)) {
            issues.push({
              type: 'closure_reference_leak',
              severity: 'medium',
              message: `第${index + 1}行: 保存闭包函数引用可能导致大对象无法释放`,
              suggestion: '如果不再需要闭包功能，请将引用设置为null以允许垃圾回收'
            });
          }
        }
      }
    });
    
    return issues;
  }

  private containsLargeObjectCreation(functionCode: string): boolean {
    // 检查是否包含大数组或大对象创建
    const largeArrayPattern = /new\s+Array\s*\(\s*\d{4,}\s*\)/;
    const fillPattern = /\.fill\s*\(/;
    
    return largeArrayPattern.test(functionCode) || 
           (functionCode.includes('Array') && fillPattern.test(functionCode));
  }

  private functionContainsClosureWithLargeObject(code: string, functionName: string): boolean {
    // 查找函数定义
    const functionDefPattern = new RegExp(`function\\s+${functionName}\\s*\\([^)]*\\)\\s*\\{[\\s\\S]*?\\}`, 'g');
    const match = functionDefPattern.exec(code);
    
    if (match) {
      const functionBody = match[0];
      return functionBody.includes('return function') && 
             this.containsLargeObjectCreation(functionBody);
    }
    
    return false;
  }

  private getLineNumber(code: string, index: number): number {
    return code.substring(0, index).split('\n').length;
  }

  getType(): string {
    return this.detectorType;
  }
}
