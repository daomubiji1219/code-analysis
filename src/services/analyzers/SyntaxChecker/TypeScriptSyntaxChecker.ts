import * as ts from "typescript";
import type { AnalysisError } from "@/types/analysis";

// 为了向后兼容，保留SyntaxError类型别名
export type SyntaxError = AnalysisError;

// 策略接口 - 定义检查策略
interface TypeScriptCheckStrategy {
  name: string;
  check(code: string, fileName?: string): AnalysisError[];
}

// 观察者接口 - 定义结果处理方法
interface TypeScriptCheckObserver {
  onCheckComplete(strategy: string, errors: AnalysisError[]): void;
}

// 基础语法检查策略
class TypeScriptBasicSyntaxCheckStrategy implements TypeScriptCheckStrategy {
  name = 'typescript-basic-syntax';
  
  check(code: string, fileName?: string): AnalysisError[] {
    try {
      const sourceFile = this.createSourceFile(code, fileName);
      return this.getSyntaxErrors(sourceFile);
    } catch (error) {
      return [{
        line: 0, column: 0, length: 0,
        message: `TypeScript syntax analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        severity: 'error'
      }];
    }
  }
  
  private createSourceFile(code: string, fileName?: string): ts.SourceFile {
    // 根据文件名或代码内容检测ScriptKind
    const scriptKind = this.detectScriptKind(code, fileName);
    const defaultFileName = this.getDefaultFileName(scriptKind);
    
    return ts.createSourceFile(
      fileName || defaultFileName,
      code,
      ts.ScriptTarget.ES2020,
      true,
      scriptKind
    );
  }
  
  /**
   * 检测代码的ScriptKind类型
   * @param code 代码内容
   * @param fileName 文件名（可选）
   * @returns 对应的ScriptKind
   */
  private detectScriptKind(code: string, fileName?: string): ts.ScriptKind {
    // 优先根据文件扩展名判断
    if (fileName) {
      const ext = fileName.toLowerCase().split('.').pop();
      if (ext === 'tsx') return ts.ScriptKind.TSX;
      if (ext === 'jsx') return ts.ScriptKind.JSX;
      if (ext === 'js') return ts.ScriptKind.JS;
      if (ext === 'ts') return ts.ScriptKind.TS;
    }
    
    // 根据代码内容检测JSX语法
    if (this.hasJsxSyntax(code)) {
      // 如果包含TypeScript特性，则为TSX，否则为JSX
      return this.hasTypeScriptFeatures(code) ? ts.ScriptKind.TSX : ts.ScriptKind.JSX;
    }
    
    // 检测是否包含TypeScript特性
    if (this.hasTypeScriptFeatures(code)) {
      return ts.ScriptKind.TS;
    }
    
    // 默认为TypeScript
    return ts.ScriptKind.TS;
  }
  
  /**
   * 检测代码是否包含JSX语法
   * @param code 代码内容
   * @returns 是否包含JSX语法
   */
  private hasJsxSyntax(code: string): boolean {
    // 检测JSX元素的基本模式
    const jsxPatterns = [
      /<[A-Z][a-zA-Z0-9]*[^>]*>/,  // 组件标签开始 <Component>
      /<[a-z]+[^>]*>/,             // HTML标签开始 <div>
      /<\/[A-Za-z][a-zA-Z0-9]*>/,  // 结束标签 </div>
      /{[^}]*}/,                   // JSX表达式 {expression}
      /className=/,                // React特有的className属性
      /onClick=/,                  // 事件处理器
      /return\s*\(/                // return ( 通常后跟JSX
    ];
    
    return jsxPatterns.some(pattern => pattern.test(code));
  }
  
  /**
   * 检测代码是否包含TypeScript特性
   * @param code 代码内容
   * @returns 是否包含TypeScript特性
   */
  private hasTypeScriptFeatures(code: string): boolean {
    const tsPatterns = [
      /:\s*[A-Z][a-zA-Z0-9<>[\]|&,\s]*[^=]/,  // 类型注解
      /interface\s+[A-Z]/,                     // 接口定义
      /type\s+[A-Z]/,                          // 类型别名
      /enum\s+[A-Z]/,                          // 枚举
      /public\s+|private\s+|protected\s+/,     // 访问修饰符
      /implements\s+/,                         // 实现接口
      /extends\s+[A-Z]/,                       // 继承
      /<[A-Z][a-zA-Z0-9]*>/,                   // 泛型
      /as\s+[A-Z]/,                            // 类型断言
      /readonly\s+/                            // readonly修饰符
    ];
    
    return tsPatterns.some(pattern => pattern.test(code));
  }
  
  /**
   * 根据ScriptKind获取默认文件名
   * @param scriptKind ScriptKind类型
   * @returns 默认文件名
   */
  private getDefaultFileName(scriptKind: ts.ScriptKind): string {
    switch (scriptKind) {
      case ts.ScriptKind.TSX: return 'temp.tsx';
      case ts.ScriptKind.JSX: return 'temp.jsx';
      case ts.ScriptKind.JS: return 'temp.js';
      case ts.ScriptKind.TS:
      default: return 'temp.ts';
    }
  }
  
  private getSyntaxErrors(sourceFile: ts.SourceFile): AnalysisError[] {
    const syntaxDiagnostics = this.getSyntaxDiagnosticsOnly(sourceFile);
    
    return syntaxDiagnostics.map(diagnostic => ({
      line: diagnostic.file ? 
        diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start!).line + 1 : 0,
      column: diagnostic.file ? 
        diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start!).character + 1 : 0,
      length: diagnostic.length || 0,
      message: ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'),
      severity: 'error' as const
    }));
  }
  
  private getSyntaxDiagnosticsOnly(sourceFile: ts.SourceFile): ts.Diagnostic[] {
    const options: ts.CompilerOptions = {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.None,
      noResolve: true,
      skipLibCheck: true,
      noEmit: true,
      strict: false,
      noImplicitAny: false,
      strictNullChecks: false
    };

    const host: ts.CompilerHost = {
      getSourceFile: (fileName) => fileName === sourceFile.fileName ? sourceFile : undefined,
      writeFile: () => {},
      getCurrentDirectory: () => '',
      getDirectories: () => [],
      fileExists: () => false,
      readFile: () => undefined,
      getCanonicalFileName: (fileName) => fileName,
      useCaseSensitiveFileNames: () => true,
      getNewLine: () => '\n',
      getDefaultLibFileName: () => ''
    };

    const program = ts.createProgram([sourceFile.fileName], options, host);
    
    return program.getSyntacticDiagnostics(sourceFile).filter(diagnostic => {
      const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n');
      return !message.includes('Cannot find module') && 
             !message.includes('Cannot find name') &&
             !message.includes('Type') &&
             !message.includes('Property');
    });
  }
}

// TypeScript代码风格检查策略
class TypeScriptCodeStyleCheckStrategy implements TypeScriptCheckStrategy {
  name = 'typescript-code-style';
  
  private rules: Array<(line: string, lineNumber: number) => AnalysisError[]> = [
    this.checkEqualityOperators,
    this.checkVarUsage,
    this.checkConsoleLogs,
    this.checkAnyType,
    this.checkInterfaceNaming,
    this.checkTypeAssertions,
    this.checkNonNullAssertion,
    this.checkEnumNaming
  ];
  
  check(code: string): AnalysisError[] {
    // fileName参数用于未来扩展，当前基于行的检查不需要使用
    return code.split('\n')
      .flatMap((line, index) => this.checkLine(line, index + 1));
  }
  
  private checkLine(line: string, lineNumber: number): AnalysisError[] {
    return this.rules.flatMap(rule => rule.call(this, line, lineNumber));
  }
  
  private checkEqualityOperators(line: string, lineNumber: number): AnalysisError[] {
    const matchIndex = line.search(/^(?<![!=])={2}(?![=])$/);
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
  
  private checkAnyType(line: string, lineNumber: number): AnalysisError[] {
    const anyIndex = line.indexOf(': any');
    if (anyIndex === -1) return [];

    return [{
      line: lineNumber,
      column: anyIndex + 1,
      length: 5,
      message: 'Avoid using "any" type, consider using more specific types',
      severity: 'warning'
    }];
  }
  
  private checkInterfaceNaming(line: string, lineNumber: number): AnalysisError[] {
    if (!line.trim().startsWith('interface ')) return [];
    
    const interfaceMatch = line.match(/interface\s+([A-Za-z_][A-Za-z0-9_]*)/); 
    if (interfaceMatch && !interfaceMatch[1].startsWith('I')) {
      return [{
        line: lineNumber,
        column: line.indexOf(interfaceMatch[1]) + 1,
        length: interfaceMatch[1].length,
        message: 'Consider prefixing interface names with "I" (e.g., IUserData)',
        severity: 'info'
      }];
    }
    return [];
  }
  
  private checkTypeAssertions(line: string, lineNumber: number): AnalysisError[] {
    if (!line.includes(' as ') || line.includes('// ')) return [];
    
    return [{
      line: lineNumber,
      column: line.indexOf(' as ') + 1,
      length: 4,
      message: 'Type assertions should be used sparingly, consider type guards instead',
      severity: 'info'
    }];
  }
  
  private checkNonNullAssertion(line: string, lineNumber: number): AnalysisError[] {
    const indices = [line.indexOf('!.'), line.indexOf('!;'), line.indexOf('!)')];
    const index = Math.max(...indices);
    if (index <= 0) return [];

    return [{
      line: lineNumber,
      column: index + 1,
      length: 1,
      message: 'Non-null assertion operator should be used carefully, consider proper null checks',
      severity: 'warning'
    }];
  }
  
  private checkEnumNaming(line: string, lineNumber: number): AnalysisError[] {
    if (!line.trim().startsWith('enum ')) return [];
    
    const enumMatch = line.match(/enum\s+([A-Za-z_][A-Za-z0-9_]*)/); 
    if (enumMatch && enumMatch[1][0] !== enumMatch[1][0].toUpperCase()) {
      return [{
        line: lineNumber,
        column: line.indexOf(enumMatch[1]) + 1,
        length: enumMatch[1].length,
        message: 'Enum names should start with uppercase letter (PascalCase)',
        severity: 'info'
      }];
    }
    return [];
  }
}

// TypeScript类型检查策略
class TypeScriptTypeIssuesCheckStrategy implements TypeScriptCheckStrategy {
  name = 'typescript-type-issues';
  
  private rules: Array<(line: string, lineNumber: number) => AnalysisError[]> = [
    this.checkFunctionParameterTypes,
    this.checkArrowFunctionParameterTypes,
    this.checkVariableTypeAnnotations
  ];
  
  check(code: string): AnalysisError[] {
    // fileName参数用于未来扩展，当前基于行的检查不需要使用
    return code.split('\n')
      .flatMap((line, index) => this.checkLine(line, index + 1));
  }
  
  private checkLine(line: string, lineNumber: number): AnalysisError[] {
    return this.rules.flatMap(rule => rule.call(this, line, lineNumber));
  }
  
  private checkFunctionParameterTypes(line: string, lineNumber: number): AnalysisError[] {
    const functionMatch = line.match(/function\s+\w+\s*\(([^)]*)\)/);
    if (!functionMatch) return [];
    
    const params = functionMatch[1];
    if (params && !params.includes(':') && params.trim() !== '') {
      return [{
        line: lineNumber,
        column: line.indexOf('(') + 1,
        length: params.length + 2,
        message: 'Consider adding type annotations to function parameters',
        severity: 'info'
      }];
    }
    return [];
  }
  
  private checkArrowFunctionParameterTypes(line: string, lineNumber: number): AnalysisError[] {
    const arrowFunctionMatch = line.match(/\(([^)]*)\)\s*=>/);
    if (!arrowFunctionMatch) return [];
    
    const params = arrowFunctionMatch[1];
    if (params && !params.includes(':') && params.trim() !== '') {
      return [{
        line: lineNumber,
        column: line.indexOf('(') + 1,
        length: params.length + 2,
        message: 'Consider adding type annotations to arrow function parameters',
        severity: 'info'
      }];
    }
    return [];
  }
  
  private checkVariableTypeAnnotations(line: string, lineNumber: number): AnalysisError[] {
    const varDeclMatch = line.match(/(let|const)\s+(\w+)\s*=/);
    if (!varDeclMatch || line.includes(':')) return [];
    
    if (line.includes('{}') || line.includes('[]') || line.includes('new ')) {
      return [{
        line: lineNumber,
        column: line.indexOf(varDeclMatch[2]) + 1,
        length: varDeclMatch[2].length,
        message: 'Consider adding explicit type annotation for complex expressions',
        severity: 'info'
      }];
    }
    return [];
  }
}

// TypeScript高级特性检查策略
class TypeScriptAdvancedFeaturesCheckStrategy implements TypeScriptCheckStrategy {
  name = 'typescript-advanced-features';
  
  private rules: Array<(line: string, lineNumber: number) => AnalysisError[]> = [
    this.checkGenericConstraints,
    this.checkMappedTypes,
    this.checkConditionalTypeComplexity,
    this.checkDecoratorUsage,
    this.checkNamespaceUsage
  ];
  
  check(code: string): AnalysisError[] {
    // fileName参数用于未来扩展，当前基于行的检查不需要使用
    return code.split('\n')
      .flatMap((line, index) => this.checkLine(line, index + 1));
  }
  
  private checkLine(line: string, lineNumber: number): AnalysisError[] {
    return this.rules.flatMap(rule => rule.call(this, line, lineNumber));
  }
  
  private checkGenericConstraints(line: string, lineNumber: number): AnalysisError[] {
    if (!line.includes('<T extends') || line.includes('keyof')) return [];
    
    return [{
      line: lineNumber,
      column: line.indexOf('<T extends') + 1,
      length: 11,
      message: 'Consider using keyof constraints for better type safety',
      severity: 'info'
    }];
  }
  
  private checkMappedTypes(line: string, lineNumber: number): AnalysisError[] {
    if (!line.includes('Record<') || !line.includes('string,')) return [];
    
    return [{
      line: lineNumber,
      column: line.indexOf('Record<') + 1,
      length: 7,
      message: 'Consider using more specific key types instead of string',
      severity: 'info'
    }];
  }
  
  private checkConditionalTypeComplexity(line: string, lineNumber: number): AnalysisError[] {
    if (!line.includes('?') || !line.includes(':') || !line.includes('extends')) return [];
    
    const questionMarks = (line.match(/\?/g) || []).length;
    if (questionMarks > 2) {
      return [{
        line: lineNumber,
        column: 1,
        length: line.length,
        message: 'Complex conditional types may be hard to understand, consider breaking them down',
        severity: 'info'
      }];
    }
    return [];
  }
  
  private checkDecoratorUsage(line: string, lineNumber: number): AnalysisError[] {
    if (!line.trim().startsWith('@') || line.includes('//')) return [];
    
    const decoratorMatch = line.match(/@(\w+)/);
    if (decoratorMatch) {
      return [{
        line: lineNumber,
        column: line.indexOf('@') + 1,
        length: decoratorMatch[0].length,
        message: 'Ensure decorators are properly configured and necessary',
        severity: 'info'
      }];
    }
    return [];
  }
  
  private checkNamespaceUsage(line: string, lineNumber: number): AnalysisError[] {
    if (!line.trim().startsWith('namespace ')) return [];
    
    return [{
      line: lineNumber,
      column: 1,
      length: 9,
      message: 'Consider using ES6 modules instead of namespaces',
      severity: 'info'
    }];
  }
}

// 策略工厂 - 负责创建TypeScript检查策略实例
class TypeScriptCheckStrategyFactory {
  private static strategies = new Map<string, TypeScriptCheckStrategy>();
  
  // 注册策略
  static registerStrategy(strategy: TypeScriptCheckStrategy): void {
    this.strategies.set(strategy.name, strategy);
  }
  
  // 获取策略
  static getStrategy(name: string): TypeScriptCheckStrategy | undefined {
    return this.strategies.get(name);
  }
  
  // 获取所有策略
  static getAllStrategies(): TypeScriptCheckStrategy[] {
    return Array.from(this.strategies.values());
  }
}

// 初始化默认策略
TypeScriptCheckStrategyFactory.registerStrategy(new TypeScriptBasicSyntaxCheckStrategy());
TypeScriptCheckStrategyFactory.registerStrategy(new TypeScriptCodeStyleCheckStrategy());
TypeScriptCheckStrategyFactory.registerStrategy(new TypeScriptTypeIssuesCheckStrategy());
TypeScriptCheckStrategyFactory.registerStrategy(new TypeScriptAdvancedFeaturesCheckStrategy());

// 主题/被观察者 - TypeScript检查器核心类
class TypeScriptSyntaxCheckerSubject {
  private observers: TypeScriptCheckObserver[] = [];
  private resultCollector = {
    errors: [] as AnalysisError[],
    completeCount: 0
  };
  
  // 注册观察者
  attach(observer: TypeScriptCheckObserver): void {
    this.observers.push(observer);
  }
  
  // 移除观察者
  detach(observer: TypeScriptCheckObserver): void {
    this.observers = this.observers.filter(obs => obs !== observer);
  }
  
  // 通知所有观察者
  private notify(strategy: string, errors: AnalysisError[]): void {
    this.observers.forEach(observer => observer.onCheckComplete(strategy, errors));
  }
  
  // 执行特定检查
  checkWithStrategy(strategyName: string, code: string, fileName?: string): void {
    const strategy = TypeScriptCheckStrategyFactory.getStrategy(strategyName);
    if (strategy) {
      const errors = strategy.check(code, fileName);
      this.notify(strategyName, errors);
    }
  }
  
  // 执行所有检查
  checkAll(code: string, fileName?: string): void {
    // 重置结果收集器，确保每次调用都是全新的状态
    this.resultCollector = {
      errors: [],
      completeCount: 0
    };
    
    const allStrategies = TypeScriptCheckStrategyFactory.getAllStrategies();
    const totalCount = allStrategies.length;
    
    allStrategies.forEach(strategy => {
      const errors = strategy.check(code, fileName);
      this.resultCollector.errors.push(...errors);
      this.resultCollector.completeCount++;
      
      if (this.resultCollector.completeCount === totalCount) {
        this.notify('all', this.resultCollector.errors);
      }
    });
  }
}

// 单例模式的TypeScript检查器服务
class TypeScriptSyntaxCheckerService {
  private static instance: TypeScriptSyntaxCheckerService;
  private subject: TypeScriptSyntaxCheckerSubject;
  
  private constructor() {
    this.subject = new TypeScriptSyntaxCheckerSubject();
  }
  
  // 获取单例实例
  static getInstance(): TypeScriptSyntaxCheckerService {
    if (!TypeScriptSyntaxCheckerService.instance) {
      TypeScriptSyntaxCheckerService.instance = new TypeScriptSyntaxCheckerService();
    }
    return TypeScriptSyntaxCheckerService.instance;
  }
  
  // 注册结果处理器
  registerObserver(observer: TypeScriptCheckObserver): void {
    this.subject.attach(observer);
  }
  
  // 执行特定检查
  checkStrategy(strategyName: string, code: string, fileName?: string): void {
    this.subject.checkWithStrategy(strategyName, code, fileName);
  }
  
  // 执行所有检查
  checkAll(code: string, fileName?: string): void {
    this.subject.checkAll(code, fileName);
  }
  
  // 装饰器：添加性能监控
  withPerformanceLogging<T extends (...args: Parameters<T>) => void>(func: T): T {
    return ((...args: Parameters<T>) => {
      const start = performance.now();
      const result = func.apply(this, args);
      const end = performance.now();
      console.log(`TypeScript检查耗时: ${(end - start).toFixed(2)}ms`);
      return result;
    }) as T;
  }
}

// 导出便捷的TypeScript检查器工具
export const SyntaxChecker = {
  checkAll: (code: string, callback?: (errors: AnalysisError[]) => void, fileName?: string) => {
    const service = TypeScriptSyntaxCheckerService.getInstance();
    if (callback) {
      const observer: TypeScriptCheckObserver = {
        onCheckComplete: (_, errors) => callback(errors)
      };
      service.registerObserver(observer);
    }
    service.withPerformanceLogging(service.checkAll)(code, fileName);
  },
  
  checkBasicSyntax: (code: string, callback?: (errors: AnalysisError[]) => void, fileName?: string) => {
    const service = TypeScriptSyntaxCheckerService.getInstance();
    if (callback) {
      const observer: TypeScriptCheckObserver = {
        onCheckComplete: (_, errors) => callback(errors)
      };
      service.registerObserver(observer);
    }
    service.withPerformanceLogging(service.checkStrategy)('typescript-basic-syntax', code, fileName);
  },
  
  checkCodeStyle: (code: string, callback?: (errors: AnalysisError[]) => void, fileName?: string) => {
    const service = TypeScriptSyntaxCheckerService.getInstance();
    if (callback) {
      const observer: TypeScriptCheckObserver = {
        onCheckComplete: (_, errors) => callback(errors)
      };
      service.registerObserver(observer);
    }
    service.withPerformanceLogging(service.checkStrategy)('typescript-code-style', code, fileName);
  },
  
  checkTypeIssues: (code: string, callback?: (errors: AnalysisError[]) => void, fileName?: string) => {
    const service = TypeScriptSyntaxCheckerService.getInstance();
    if (callback) {
      const observer: TypeScriptCheckObserver = {
        onCheckComplete: (_, errors) => callback(errors)
      };
      service.registerObserver(observer);
    }
    service.withPerformanceLogging(service.checkStrategy)('typescript-type-issues', code, fileName);
  },
  
  checkAdvancedFeatures: (code: string, callback?: (errors: AnalysisError[]) => void, fileName?: string) => {
    const service = TypeScriptSyntaxCheckerService.getInstance();
    if (callback) {
      const observer: TypeScriptCheckObserver = {
        onCheckComplete: (_, errors) => callback(errors)
      };
      service.registerObserver(observer);
    }
    service.withPerformanceLogging(service.checkStrategy)('typescript-advanced-features', code, fileName);
  },
  
  // 允许注册自定义检查策略
  registerStrategy: (strategy: TypeScriptCheckStrategy) => {
    TypeScriptCheckStrategyFactory.registerStrategy(strategy);
  }
};
