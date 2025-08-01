// 新建专门的语法检测模块
import * as ts from "typescript";
import type { AnalysisError } from "@/types/analysis";

// 为了向后兼容，保留SyntaxError类型别名
export type SyntaxError = AnalysisError;

export class JavaScriptSyntaxChecker {
  // ==================== 核心检查方法 ====================

  /**
   * 检查基础语法错误（仅检查真正的语法问题）
   */
  checkBasicSyntax(code: string): AnalysisError[] {
    try {
      const sourceFile = ts.createSourceFile(
        "temp.js",
        code,
        ts.ScriptTarget.ES2020,
        true,
        ts.ScriptKind.JS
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
   * 检查代码风格问题（轻量级）
   */
  checkCodeStyle(code: string): AnalysisError[] {
    const issues: AnalysisError[] = [];
    const lines = code.split('\n');

    lines.forEach((line, index) => {
      const lineNumber = index + 1;
      
      // 检查常见的代码风格问题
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
      allowJs: true,
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.None, // 避免模块解析
      noResolve: true, // 不解析导入
      skipLibCheck: true, // 跳过库检查
      noEmit: true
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
    
    // 只返回语法错误，过滤掉模块相关错误
    return program.getSyntacticDiagnostics(sourceFile).filter(diagnostic => {
      const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n');
      // 过滤掉模块解析相关的错误
      return !message.includes('Cannot find module') && 
             !message.includes('Cannot find name');
    });
  }
}