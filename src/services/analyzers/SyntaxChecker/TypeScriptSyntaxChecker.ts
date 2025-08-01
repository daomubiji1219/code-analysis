// TypeScript专门的语法检测模块
import * as ts from "typescript";
import type { AnalysisError } from "@/types/analysis";

// 为了向后兼容，保留SyntaxError类型别名
export type SyntaxError = AnalysisError;

export class TypeScriptSyntaxChecker {
  // ==================== 核心检查方法 ====================

  /**
   * 检查基础语法错误（仅检查真正的语法问题）
   */
  checkBasicSyntax(code: string): AnalysisError[] {
    try {
      const sourceFile = ts.createSourceFile(
        "temp.ts",
        code,
        ts.ScriptTarget.ES2020,
        true,
        ts.ScriptKind.TS
      );

      // 只检查语法错误，不进行语义分析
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
    } catch (error) {
      return [{
        line: 0,
        column: 0,
        length: 0,
        message: `Syntax analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        severity: 'error'
      }];
    }
  }

  /**
   * 检查TypeScript特有的代码风格问题
   */
  checkCodeStyle(code: string): AnalysisError[] {
    const issues: AnalysisError[] = [];
    const lines = code.split('\n');

    lines.forEach((line, index) => {
      const lineNumber = index + 1;
      
      // 检查常见的TypeScript代码风格问题
      // 检查 == 但排除 === 和 !== 的情况
      const equalityMatch = line.match(/(?<!!)={2}(?!=)/g);
      if (equalityMatch) {
        const index = line.search(/(?<!!)={2}(?!=)/);
        issues.push({
          line: lineNumber,
          column: index + 1,
          length: 2,
          message: 'Use === instead of == for strict equality',
          severity: 'warning'
        });
      }
      
      if (line.includes('var ')) {
        issues.push({
          line: lineNumber,
          column: line.indexOf('var ') + 1,
          length: 3,
          message: 'Consider using let or const instead of var',
          severity: 'info'
        });
      }
      
      if (line.includes('console.log')) {
        issues.push({
          line: lineNumber,
          column: line.indexOf('console.log') + 1,
          length: 11,
          message: 'Consider removing console.log in production',
          severity: 'info'
        });
      }

      // TypeScript特有检查
      if (line.includes(': any')) {
        issues.push({
          line: lineNumber,
          column: line.indexOf(': any') + 1,
          length: 5,
          message: 'Avoid using "any" type, consider using more specific types',
          severity: 'warning'
        });
      }

      // 检查未使用的导入（简化版）
      if (line.trim().startsWith('import') && line.includes('from')) {
        const importMatch = line.match(/import\s+{([^}]+)}/);
        if (importMatch) {
          // 这里可以进一步检查这些导入是否在代码中被使用
          // 为了简化，这里只是一个示例占位符
          // const imports = importMatch[1].split(',').map(imp => imp.trim());
        }
      }

      // 检查接口命名约定
      if (line.trim().startsWith('interface ')) {
        const interfaceMatch = line.match(/interface\s+([A-Za-z_][A-Za-z0-9_]*)/);
        if (interfaceMatch && !interfaceMatch[1].startsWith('I')) {
          issues.push({
            line: lineNumber,
            column: line.indexOf(interfaceMatch[1]) + 1,
            length: interfaceMatch[1].length,
            message: 'Consider prefixing interface names with "I" (e.g., IUserData)',
            severity: 'info'
          });
        }
      }
    });

    return issues;
  }

  /**
   * 检查TypeScript类型相关问题（轻量级）
   */
  checkTypeIssues(code: string): AnalysisError[] {
    const issues: AnalysisError[] = [];
    const lines = code.split('\n');

    lines.forEach((line, index) => {
      const lineNumber = index + 1;
      
      // 检查函数参数是否有类型注解
      const functionMatch = line.match(/function\s+\w+\s*\(([^)]*)\)/);
      if (functionMatch) {
        const params = functionMatch[1];
        if (params && !params.includes(':') && params.trim() !== '') {
          issues.push({
            line: lineNumber,
            column: line.indexOf('(') + 1,
            length: params.length + 2,
            message: 'Consider adding type annotations to function parameters',
            severity: 'info'
          });
        }
      }

      // 检查箭头函数参数类型
      const arrowFunctionMatch = line.match(/\(([^)]*)\)\s*=>/);
      if (arrowFunctionMatch) {
        const params = arrowFunctionMatch[1];
        if (params && !params.includes(':') && params.trim() !== '') {
          issues.push({
            line: lineNumber,
            column: line.indexOf('(') + 1,
            length: params.length + 2,
            message: 'Consider adding type annotations to arrow function parameters',
            severity: 'info'
          });
        }
      }

      // 检查变量声明是否需要类型注解
      const varDeclMatch = line.match(/(let|const)\s+(\w+)\s*=/);
      if (varDeclMatch && !line.includes(':')) {
        // 如果赋值是复杂表达式，建议添加类型注解
        if (line.includes('{}') || line.includes('[]') || line.includes('new ')) {
          issues.push({
            line: lineNumber,
            column: line.indexOf(varDeclMatch[2]) + 1,
            length: varDeclMatch[2].length,
            message: 'Consider adding explicit type annotation for complex expressions',
            severity: 'info'
          });
        }
      }
    });

    return issues;
  }

  // ==================== 私有辅助方法 ====================

  /**
   * 仅获取语法诊断，避免语义分析的复杂性
   */
  private getSyntaxDiagnosticsOnly(sourceFile: ts.SourceFile): ts.Diagnostic[] {
    // 创建最简化的编译器选项
    const options: ts.CompilerOptions = {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.None, // 避免模块解析
      noResolve: true, // 不解析导入
      skipLibCheck: true, // 跳过库检查
      noEmit: true,
      strict: false, // 关闭严格模式以减少语义检查
      noImplicitAny: false,
      strictNullChecks: false
    };

    // 创建简化的编译器主机
    const host: ts.CompilerHost = {
      getSourceFile: (fileName) => fileName === sourceFile.fileName ? sourceFile : undefined,
      writeFile: () => {},
      getCurrentDirectory: () => '',
      getDirectories: () => [],
      fileExists: () => false, // 简化：假设没有其他文件
      readFile: () => undefined,
      getCanonicalFileName: (fileName) => fileName,
      useCaseSensitiveFileNames: () => true,
      getNewLine: () => '\n',
      getDefaultLibFileName: () => '' // 不使用默认库
    };

    const program = ts.createProgram([sourceFile.fileName], options, host);
    
    // 只返回语法错误，过滤掉模块相关错误和类型错误
    return program.getSyntacticDiagnostics(sourceFile).filter(diagnostic => {
      const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n');
      // 过滤掉模块解析相关的错误和类型相关错误
      return !message.includes('Cannot find module') && 
             !message.includes('Cannot find name') &&
             !message.includes('Type') &&
             !message.includes('Property');
    });
  }
}