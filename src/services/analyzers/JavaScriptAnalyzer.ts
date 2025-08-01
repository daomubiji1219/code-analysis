// src/services/analyzers/JavaScriptAnalyzer.ts
import * as ts from "typescript";
import type { JSAnalysisResult } from "@/types/analysis";
import { BaseAnalyzer } from './BaseAnalyzer';
import { TypeScriptAnalyzer } from "./TypeScriptAnalyzer"; // 复用TS分析器基础功能
import { JavaScriptSyntaxChecker } from './SyntaxChecker/JavaScriptSyntaxChecker';
import { analyzeCodeSmells } from "@/services/analyzers/CodeSmell/index";
import { SecurityChecker } from './SecurityChecker';
// import { ASTTraverser } from './ASTTraverser';
// import type { NodeVisitor } from './ASTTraverser';

export class JavaScriptAnalyzer extends BaseAnalyzer {
  private tsAnalyzer: TypeScriptAnalyzer;
  private syntaxChecker: JavaScriptSyntaxChecker;
  // private astTraverser: ASTTraverser;

  constructor() {
    super();
    this.tsAnalyzer = new TypeScriptAnalyzer();
    this.syntaxChecker = new JavaScriptSyntaxChecker();
    // this.astTraverser = new ASTTraverser();
  }

  // ==================== 核心接口方法 ====================
  
  getLanguageName(): string {
    return 'javascript';
  }

  getSupportedExtensions(): string[] {
    return ['.js', '.jsx', '.mjs'];
  }

  analyze(code: string): JSAnalysisResult {
    return this.analyzeJavaScript(code);
  }

  // ==================== 主要分析方法 ====================

  /**
   * 分析JavaScript代码
   * @param code JavaScript代码字符串
   * @returns JavaScript分析结果
   */
  analyzeJavaScript(code: string): JSAnalysisResult {
    // 检测ECMAScript版本（简化版）
    const esVersion = this.detectEsVersion(code);
    const { sourceFile, moduleType } = this.parseJsCode(code, esVersion);

    // 检查语法错误
    const syntaxErrors = this.getJsSyntaxErrors(sourceFile);

    // 复用TypeScript分析器的复杂度分析逻辑
    const complexityReport = this.tsAnalyzer.analyzeComplexity(sourceFile);

    // 分析代码异味
    const codeSmells = analyzeCodeSmells(code);

    // 添加安全检测
    const securityIssues = SecurityChecker.analyze(code);

    return {
      ...complexityReport,
      esVersion: this.getEsVersionName(esVersion),
      moduleType,
      errors: syntaxErrors,
      codeSmells,
      security: securityIssues,
    };
  }

  /**
   * 解析JavaScript代码为AST
   * @param code JavaScript代码字符串
   * @param esVersion 目标ECMAScript版本
   * @returns 解析后的AST与分析元数据
   */
  parseJsCode(
    code: string,
    esVersion: ts.ScriptTarget = ts.ScriptTarget.ES2020
  ): {
    sourceFile: ts.SourceFile;
    moduleType: "commonjs" | "esm" | "script";
  } {
    // 检测模块类型
    const moduleType = this.detectModuleType(code);

    // 创建JavaScript源文件AST
    const sourceFile = ts.createSourceFile(
      "temp.js", // 虚拟文件名
      code,
      esVersion, // 指定JavaScript版本
      true, // 保留原始文本
      ts.ScriptKind.JS
    );

    return { sourceFile, moduleType };
  }

  /**
   * 获取JavaScript语法错误（简化版）
   * @param sourceFile 解析后的AST对象
   * @returns 语法错误信息列表
   */
  getJsSyntaxErrors(sourceFile: ts.SourceFile): string[] {
    try {
      const code = sourceFile.getFullText();
      
      // 使用专门的语法检测器
      const syntaxErrors = this.syntaxChecker.checkBasicSyntax(code);
      const styleIssues = this.syntaxChecker.checkCodeStyle(code);
      
      const allIssues = [...syntaxErrors, ...styleIssues];
      
      return allIssues.map(issue => 
        `${issue.severity.toUpperCase()}: ${issue.message} (Line ${issue.line}, Col ${issue.column})`
      );
    } catch (error) {
      return [`JavaScript analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`];
    }
  }

  // ==================== 私有工具方法 ====================

  /**
   * 检测JavaScript模块类型
   * @param code 代码字符串
   * @returns 模块类型
   */
  private detectModuleType(code: string): "commonjs" | "esm" | "script" {
    if (
      code.includes("require(") ||
      code.includes("module.exports") ||
      code.includes("exports.")
    ) {
      return "commonjs";
    }
    if (code.includes("import ") || code.includes("export ")) {
      return "esm";
    }
    return "script";
  }

  /**
   * 检测JavaScript代码使用的ECMAScript版本
   * @param code 代码字符串
   * @returns TypeScript ScriptTarget
   */
  private detectEsVersion(code: string): ts.ScriptTarget {
    // 简单检测逻辑，可根据需要扩展
    if (code.includes("class") && code.includes("extends"))
      return ts.ScriptTarget.ES2015;
    if (code.includes("async") && code.includes("await"))
      return ts.ScriptTarget.ES2017;
    if (code.includes("??") || code.includes("?."))
      return ts.ScriptTarget.ES2020;
    return ts.ScriptTarget.ES2020; // 默认版本
  }

  /**
   * 将ScriptTarget转换为版本名称
   * @param target ScriptTarget值
   * @returns 版本名称字符串
   */
  private getEsVersionName(target: ts.ScriptTarget): string {
    const versionMap: Record<number, string> = {
      [ts.ScriptTarget.ES2015]: "ES6 (2015)",
      [ts.ScriptTarget.ES2017]: "ES2017",
      [ts.ScriptTarget.ES2020]: "ES2020",
      [ts.ScriptTarget.Latest]: "Latest",
    };
    return versionMap[target] || "Unknown";
  }

  // 注释：此方法未被使用
  // // 在JavaScriptAnalyzer类中添加
  // /**
  //  * 处理JavaScript特有节点（如var声明、函数表达式等）
  //  * @param node AST节点
  //  */
  // private handleJsSpecificNodes(node: ts.Node): void {
  //   if (ts.isVariableDeclarationList(node)) {
  //     // 处理var声明（与let/const区分）
  //     // 处理var声明的变量追踪
  //     if (node.flags & ts.NodeFlags.Let) {
  //       // Found let declaration
  //     } else if (node.flags & ts.NodeFlags.Const) {
  //       // Found const declaration
  //     } else {
  //       // Found var declaration
  //     }
  //   } else if (ts.isFunctionExpression(node) && node.name) {
  //     // 处理命名函数表达式
  //     // Found named function expression
  //   } else if (ts.isExportAssignment(node)) {
  //     // 处理CommonJS导出
  //     // Found export assignment
  //   }
  // }

  // 注释：此方法未被使用
  // // 重写AST遍历方法以处理JavaScript节点
  // traverseAST(
  //   sourceFile: ts.SourceFile,
  //   callback: (node: ts.Node) => void
  // ): void {
  //   const visitor: NodeVisitor = {
  //     visitNode: (node) => {
  //       // 处理JavaScript特定节点
  //       this.handleJsSpecificNodes(node);
  //       // 执行通用回调
  //       callback(node);
  //     }
  //   };
  //   this.astTraverser.traverse(sourceFile, visitor);
  // }


}
