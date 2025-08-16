import * as ts from "typescript";
import type { AnalysisError } from "@/types/analysis";

//268行策略工厂

// 为了向后兼容，保留SyntaxError类型别名
export type SyntaxError = AnalysisError;

// 策略接口 - 定义检查策略
interface CheckStrategy {
  name: string;
  check(code: string): AnalysisError[];
}

// 观察者接口 - 定义结果处理方法
interface CheckObserver {
  onCheckComplete(strategy: string, errors: AnalysisError[]): void;
}

// 基础语法检查策略
class BasicSyntaxCheckStrategy implements CheckStrategy {
  name = 'basic-syntax';
  
  check(code: string): AnalysisError[] {
    try {
      const sourceFile = this.createSourceFile(code);
      return this.getSyntaxErrors(sourceFile);
    } catch (error) {
      return [{
        line: 0, column: 0, length: 0,
        message: `Syntax analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        severity: 'error'
      }];
    }
  }
  
  private createSourceFile(code: string): ts.SourceFile {
    return ts.createSourceFile(
      "temp.js",
      code,
      ts.ScriptTarget.ES2020,
      true,
      ts.ScriptKind.JS
    );
  }
  
  private getSyntaxErrors(sourceFile: ts.SourceFile): AnalysisError[] {
    const program = ts.createProgram(
      [sourceFile.fileName],
      { allowJs: true, target: ts.ScriptTarget.ES2020, noResolve: true },
      this.createCompilerHost(sourceFile)
    );

    return program.getSyntacticDiagnostics(sourceFile)
      .filter(this.isRelevantError)
      .map(this.convertToAnalysisError);
  }
  
  private createCompilerHost(sourceFile: ts.SourceFile): ts.CompilerHost {
    return {
      getSourceFile: (fileName) => fileName === sourceFile.fileName ? sourceFile : undefined,
      writeFile: () => {},
      getCurrentDirectory: () => '',
      getDirectories: () => [],
      fileExists: () => false,
      readFile: () => undefined,
      getCanonicalFileName: (f) => f,
      useCaseSensitiveFileNames: () => true,
      getNewLine: () => '\n',
      getDefaultLibFileName: () => ''
    };
  }
  
  private isRelevantError(diagnostic: ts.Diagnostic): boolean {
    const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n');
    return !message.includes('Cannot find module') && !message.includes('Cannot find name');
  }
  
  private convertToAnalysisError(diagnostic: ts.Diagnostic): AnalysisError {
    const position = diagnostic.file?.getLineAndCharacterOfPosition(diagnostic.start!);
    return {
      line: position ? position.line + 1 : 0,
      column: position ? position.character + 1 : 0,
      length: diagnostic.length || 0,
      message: ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'),
      severity: 'error'
    };
  }
}

// 代码风格检查策略
class CodeStyleCheckStrategy implements CheckStrategy {
  name = 'code-style';
  
  private rules: Array<(line: string, lineNumber: number) => AnalysisError[]> = [
    this.checkEqualityOperators,
    this.checkVarUsage,
    this.checkConsoleLogs
  ];
  
  check(code: string): AnalysisError[] {
    return code.split('\n')
      .flatMap((line, index) => this.checkLine(line, index + 1));
  }
  
  private checkLine(line: string, lineNumber: number): AnalysisError[] {
    return this.rules.flatMap(rule => rule.call(this, line, lineNumber));
  }
  
  private checkEqualityOperators(line: string, lineNumber: number): AnalysisError[] {
    const matchIndex = line.search(/(?<!!)={2}(?!=)/);
    if (matchIndex === -1) return [];

    return [{
      line: lineNumber,
      column: matchIndex + 1,
      length: 2,
      message: 'Use === instead of == for strict equality',
      severity: 'warning'
    }];
  }
  
  private checkVarUsage(line: string, lineNumber: number): AnalysisError[] {
    const varIndex = line.indexOf('var ');
    if (varIndex === -1) return [];

    return [{
      line: lineNumber,
      column: varIndex + 1,
      length: 3,
      message: 'Consider using let or const instead of var',
      severity: 'info'
    }];
  }
  
  private checkConsoleLogs(line: string, lineNumber: number): AnalysisError[] {
    const logIndex = line.indexOf('console.log');
    if (logIndex === -1) return [];

    return [{
      line: lineNumber,
      column: logIndex + 1,
      length: 11,
      message: 'Consider removing console.log in production',
      severity: 'info'
    }];
  }
}


// JavaScript特定问题检查策略
export class JavaScriptSpecificIssuesCheckStrategy implements CheckStrategy {
  // 策略名称，用于注册和识别
  name = 'javascript-specific-issues';
  
  /**
   * 检查JavaScript特定的代码问题
   * @param code 要检查的代码字符串
   * @returns 检查出的问题列表
   */
  check(code: string): AnalysisError[] {
    const issues: AnalysisError[] = [];
    const lines = code.split('\n');

    lines.forEach((line, index) => {
      const lineNumber = index + 1;
      
      // 检查eval的使用
      this.checkEvalUsage(line, lineNumber, issues);
      
      // 检查with语句
      this.checkWithStatement(line, lineNumber, issues);
      
      // 检查全局变量的使用
      this.checkWindowUsage(line, lineNumber, issues);
      
      // 检查异步函数但没有错误处理
      this.checkAsyncWithoutErrorHandling(line, lineNumber, code, issues);
      
      // 检查Promise但没有错误处理
      this.checkPromiseWithoutCatch(line, lineNumber, issues);
    });

    return issues;
  }
  
  /**
   * 检查eval()的使用
   */
  private checkEvalUsage(line: string, lineNumber: number, issues: AnalysisError[]): void {
    if (line.includes('eval(')) {
      issues.push({
        line: lineNumber,
        column: line.indexOf('eval(') + 1,
        length: 4,
        message: 'Avoid using eval() as it can be dangerous and affects performance',
        severity: 'warning'
      });
    }
  }
  
  /**
   * 检查with语句的使用
   */
  private checkWithStatement(line: string, lineNumber: number, issues: AnalysisError[]): void {
    if (line.includes('with(')) {
      issues.push({
        line: lineNumber,
        column: line.indexOf('with(') + 1,
        length: 4,
        message: 'Avoid using with statement as it can cause confusion',
        severity: 'warning'
      });
    }
  }
  
  /**
   * 检查window全局变量的使用
   */
  private checkWindowUsage(line: string, lineNumber: number, issues: AnalysisError[]): void {
    if (line.includes('window.') && !line.includes('typeof window')) {
      issues.push({
        line: lineNumber,
        column: line.indexOf('window.') + 1,
        length: 6,
        message: 'Consider checking if window object exists before using it',
        severity: 'info'
      });
    }
  }
  
  /**
   * 检查异步函数但没有错误处理
   */
  private checkAsyncWithoutErrorHandling(
    line: string, 
    lineNumber: number, 
    code: string, 
    issues: AnalysisError[]
  ): void {
    if (line.includes('async ') && !code.includes('try') && !code.includes('catch')) {
      issues.push({
        line: lineNumber,
        column: line.indexOf('async') + 1,
        length: 5,
        message: 'Async functions should include error handling with try-catch',
        severity: 'info'
      });
    }
  }
  
  /**
   * 检查Promise但没有错误处理
   */
  private checkPromiseWithoutCatch(line: string, lineNumber: number, issues: AnalysisError[]): void {
    if (line.includes('.then(') && !line.includes('.catch(')) {
      issues.push({
        line: lineNumber,
        column: line.indexOf('.then(') + 1,
        length: 5,
        message: 'Promise chains should include error handling with .catch()',
        severity: 'info'
      });
    }
  }
}


// 策略工厂 - 负责创建检查策略实例
class CheckStrategyFactory {
  private static strategies = new Map<string, CheckStrategy>();
  
  // 注册策略
  static registerStrategy(strategy: CheckStrategy): void {
    this.strategies.set(strategy.name, strategy);
  }
  
  // 获取策略
  static getStrategy(name: string): CheckStrategy | undefined {
    return this.strategies.get(name);
  }
  
  // 获取所有策略
  static getAllStrategies(): CheckStrategy[] {
    return Array.from(this.strategies.values());
  }
}

// 初始化默认策略
CheckStrategyFactory.registerStrategy(new BasicSyntaxCheckStrategy());
CheckStrategyFactory.registerStrategy(new CodeStyleCheckStrategy());
CheckStrategyFactory.registerStrategy(new JavaScriptSpecificIssuesCheckStrategy());

// 主题/被观察者 - 检查器核心类
class SyntaxCheckerSubject {
  private observers: CheckObserver[] = [];
  private resultCollector={
    errors:[] as AnalysisError[],
    completeCount:0
  }
  
  // 注册观察者
  attach(observer: CheckObserver): void {
    this.observers.push(observer);
  }
  
  // 移除观察者
  detach(observer: CheckObserver): void {
    this.observers = this.observers.filter(obs => obs !== observer);
  }
  
  // 通知所有观察者
  private notify(strategy: string, errors: AnalysisError[]): void {
    this.observers.forEach(observer => observer.onCheckComplete(strategy, errors));
  }
  
  // 执行特定检查
  checkWithStrategy(strategyName: string, code: string): void {
    const strategy = CheckStrategyFactory.getStrategy(strategyName);
    if (strategy) {
      const errors = strategy.check(code);
      this.notify(strategyName, errors);
    }
  }
  
  // 执行所有检查
  checkAll(code: string): void {
    // 重置结果收集器，确保每次调用都是全新的状态
    this.resultCollector = {
      errors: [],
      completeCount: 0
    };
    
    const allStrategies = CheckStrategyFactory.getAllStrategies();
    const totalCount = allStrategies.length;
    
    allStrategies.forEach(strategy => {
      const errors = strategy.check(code);
      this.resultCollector.errors.push(...errors);
      this.resultCollector.completeCount++;
      
      if(this.resultCollector.completeCount === totalCount){
        this.notify('all', this.resultCollector.errors);
      }
    });
  }
}

// 单例模式的检查器服务
class SyntaxCheckerService {
  private static instance: SyntaxCheckerService;
  private subject: SyntaxCheckerSubject;
  
  private constructor() {
    this.subject = new SyntaxCheckerSubject();
  }
  
  // 获取单例实例
  static getInstance(): SyntaxCheckerService {
    if (!SyntaxCheckerService.instance) {
      SyntaxCheckerService.instance = new SyntaxCheckerService();
    }
    return SyntaxCheckerService.instance;
  }
  
  // 注册结果处理器
  registerObserver(observer: CheckObserver): void {
    this.subject.attach(observer);
  }
  
  // 执行特定检查
  checkStrategy(strategyName: string, code: string): void {
    this.subject.checkWithStrategy(strategyName, code);
  }
  
  // 执行所有检查
  checkAll(code: string): void {
    this.subject.checkAll(code);
  }
  
  // 装饰器：添加性能监控
  withPerformanceLogging<T extends (...args: Parameters<T>) => void>(func: T): T {
    return ((...args: Parameters<T>) => {
      const start = performance.now();
      const result = func.apply(this, args);
      const end = performance.now();
      console.log(`Check completed in ${(end - start).toFixed(2)}ms`);
      return result;
    }) as T;
  }
}

// 导出便捷的检查器工具
export const SyntaxChecker = {
  checkAll: (code: string, callback?: (errors: AnalysisError[]) => void) => {
    const service = SyntaxCheckerService.getInstance();
    if (callback) {
      const observer: CheckObserver = {
        onCheckComplete: (_, errors) => callback(errors)
      };
      service.registerObserver(observer);
    }
    service.withPerformanceLogging(service.checkAll)(code);
  },
  
  checkSyntax: (code: string, callback?: (errors: AnalysisError[]) => void) => {
    const service = SyntaxCheckerService.getInstance();
    if (callback) {
      const observer: CheckObserver = {
        onCheckComplete: (_, errors) => callback(errors)
      };
      service.registerObserver(observer);
    }
    service.withPerformanceLogging(service.checkStrategy)('basic-syntax', code);
  },
  
  checkStyle: (code: string, callback?: (errors: AnalysisError[]) => void) => {
    const service = SyntaxCheckerService.getInstance();
    if (callback) {
      const observer: CheckObserver = {
        onCheckComplete: (_, errors) => callback(errors)
      };
      service.registerObserver(observer);
    }
    service.withPerformanceLogging(service.checkStrategy)('code-style', code);
  },

  checkJavaScriptSpecificIssues: (code: string, callback?: (errors: AnalysisError[]) => void) => {
    const service = SyntaxCheckerService.getInstance();
    if (callback) {
      const observer: CheckObserver = {
        onCheckComplete: (_, errors) => callback(errors)
      };
      service.registerObserver(observer);
    }
    service.withPerformanceLogging(service.checkStrategy)('javascript-specific-issues', code);
  },
  
  // 允许注册自定义检查策略
  registerStrategy: (strategy: CheckStrategy) => {
    CheckStrategyFactory.registerStrategy(strategy);
  }
};


    