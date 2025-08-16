import * as ts from "typescript";
import type { ComplexityReport, FunctionInfo, TSAnalysisResult,AnalysisError } from "@/types/analysis";
import { BaseAnalyzer } from './BaseAnalyzer';
import { SyntaxChecker } from './SyntaxChecker/TypeScriptSyntaxChecker';
import { ASTTraverser } from './ASTTraverser';
import type { NodeVisitor } from "@/types/traverse";
import { extractFunctions } from "@/utils/analyzers/extractFunctionInfo";
import { analyzeCodeSmells } from "@/services/analyzers/CodeSmell/index";
import { SecurityChecker } from './SecurityChecker';

//源文件，语法错误，遍历节点，复杂度分析

export class TypeScriptAnalyzer extends BaseAnalyzer {
  private syntaxChecker=SyntaxChecker;
  private astTraverser: ASTTraverser;

  constructor() {
    super();
    this.syntaxChecker = SyntaxChecker;
    this.astTraverser = new ASTTraverser();
  }

  // ==================== 核心接口方法 ====================
  
  getLanguageName(): string {
    return 'typescript';
  }

  getSupportedExtensions(): string[] {
    return ['.ts', '.tsx'];
  }

  /**
   * 主要分析入口 - 分析TypeScript代码
   * @param code 待分析的TypeScript代码
   * @returns TypeScript分析结果
   */
  analyze(code: string): TSAnalysisResult {
    const sourceFile = this.parseCode(code);
    const syntaxErrors = this.getSyntaxErrors(code);
    const complexity = this.analyzeComplexity(sourceFile);
    const codeSmells = analyzeCodeSmells(code);
    
    // 添加安全检测
    const securityIssues = SecurityChecker.analyze(code);
    
    return {
      ...complexity,
      errors: syntaxErrors,
      codeSmells,
      security: securityIssues
    };
  }

  // ==================== 主要分析方法 ====================

  /**
   * 分析代码复杂度
   * @param sourceFile AST根节点
   * @returns 复杂度分析报告
   */
  analyzeComplexity(sourceFile: ts.SourceFile): ComplexityReport {
    // 提取所有函数信息（已包含各自的复杂度计算）
    const functions: FunctionInfo[] = extractFunctions(sourceFile);
    
    // 计算整体复杂度
    let cyclomaticComplexity = 1; // 基础复杂度
    let cognitiveComplexity = 0;
    
    // 统计函数复杂度
    functions.forEach(func => {
      cyclomaticComplexity += func.cyclomaticComplexity;
      cognitiveComplexity += func.cognitiveComplexity;
    });
    
    // 遍历全局作用域的复杂度节点
    const visitor: NodeVisitor = {
      visitNode: (node) => {
        // 只计算全局作用域的复杂度（函数外部）
        if (!this.isInsideFunction(node) && this.isComplexityNode(node)) {
          cyclomaticComplexity++;
          cognitiveComplexity++;
        }
      }
    };
    
    this.astTraverser.traverse(sourceFile, visitor);
    
    // 计算代码行数
    const sourceText = sourceFile.getFullText();
    const linesOfCode = sourceText.split('\n').filter(line => 
      line.trim() && !line.trim().startsWith('//')
    ).length;
    
    return {
      cyclomaticComplexity,
      cognitiveComplexity,
      functions,
      maintainabilityIndex: this.calculateMaintainabilityIndex(
        cyclomaticComplexity,
        functions.length,
        linesOfCode
      ),
      codeSmells: []
    };
  }

  /**
   * 将代码字符串解析为TypeScript AST
   * @param code 待解析的TypeScript代码
   * @returns TypeScript源文件AST对象
   */
  parseCode(code: string): ts.SourceFile {
    // 创建临时源文件，解析代码生成AST
    return ts.createSourceFile(
      "temp.ts", // 虚拟文件名
      code, // 待解析代码
      ts.ScriptTarget.Latest, // 使用最新的TypeScript版本解析
      true // 保留原始文本信息（用于定位行号等）
    );
  }

  /**
   * 检查代码是否存在语法错误
   * @param code 待检查的TypeScript代码
   * @param fileName 文件名（可选），用于正确检测JSX/TSX语法
   * @returns 语法错误信息列表
   */
  getSyntaxErrors(code: string, fileName?: string): string[] {
    try {
      // 使用专门的语法检查器进行全面检查
      const totalErrors: AnalysisError[] = [];
      this.syntaxChecker.checkAll(code, (err) => {
        totalErrors.push(...err);
      }, fileName);
      // 使用基类的统一错误格式化方法
      return this.formatAnalysisErrors(totalErrors);
    } catch (error) {
      return [`TypeScript analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`];
    }
  }

  /**
   * 遍历AST节点并执行回调函数
   * @param sourceFile AST根节点
   * @param callback 节点处理回调函数
   */
  traverseAST(
    sourceFile: ts.SourceFile,
    callback: (node: ts.Node) => void
  ): void {
    const visitor: NodeVisitor = {
      visitNode: (node) => {
        callback(node);
      }
    };
    this.astTraverser.traverse(sourceFile, visitor);
  }

  // ==================== 私有工具方法 ====================

  /**
   * 判断节点是否为影响圈复杂度的节点类型
   * @param node AST节点
   * @returns 是否为复杂度相关节点
   */
  private isComplexityNode(node: ts.Node): boolean {
    return (
      ts.isIfStatement(node) || // if语句
      ts.isWhileStatement(node) || // while语句
      ts.isForStatement(node) || // for语句
      ts.isForInStatement(node) || // for...in语句
      ts.isForOfStatement(node) || // for...of语句
      ts.isSwitchStatement(node) || // switch语句
      ts.isConditionalExpression(node) || // 三元表达式
      ts.isCatchClause(node) || // catch子句
      node.kind === ts.SyntaxKind.BarBarToken || // ||运算符
      node.kind === ts.SyntaxKind.AmpersandAmpersandToken // &&运算符
    ); // &&运算符
  }

  /**
   * 提取函数信息
   * @param node 函数声明节点
   * @returns 函数信息对象
   */
  // private extractFunctionInfo(
  //   node: ts.FunctionDeclaration | ts.MethodDeclaration
  // ): FunctionInfo {
  //   const name = node.name?.getText() || "anonymous";
  //   const startLine = node.getSourceFile().getLineAndCharacterOfPosition(node.getStart()).line + 1;
  //   const endLine = node.getSourceFile().getLineAndCharacterOfPosition(node.getEnd()).line + 1;
  //   const parameters = node.parameters.length;

  //   return {
  //     name,
  //     startLine,
  //     endLine,
  //     parameters,
  //     cyclomaticComplexity: 1, // 初始化为1，后续会更新
  //     cognitiveComplexity: 0, // 初始化为0，后续会更新
  //   };
  // }



  /**
   * 计算函数圈复杂度（简化版）
   * @param node 函数节点
   * @returns 函数圈复杂度
   */
  // private calculateFunctionComplexity(
  //   node: ts.FunctionLikeDeclaration
  // ): number {
  //   let complexity = 1;
  //   const visit = (n: ts.Node) => {
  //     if (this.isComplexityNode(n)) {
  //       complexity++;
  //     }
  //     ts.forEachChild(n, visit);
  //   };
  //   visit(node);
  //   return complexity;
  // }

  /**
   * 判断节点是否在函数内部
   * @param node AST节点
   * @returns 是否在函数内部
   */
  private isInsideFunction(node: ts.Node): boolean {
    let parent = node.parent;
    while (parent) {
      if (ts.isFunctionDeclaration(parent) ||
          ts.isMethodDeclaration(parent) ||
          ts.isFunctionExpression(parent) ||
          ts.isArrowFunction(parent)) {
        return true;
      }
      parent = parent.parent;
    }
    return false;
  }



  /**
   * 计算可维护性指数
   * @param cyclomaticComplexity 圈复杂度
   * @param functionCount 函数数量
   * @param linesOfCode 代码行数
   * @returns 可维护性指数（0-100）
   */
  private calculateMaintainabilityIndex(
    cyclomaticComplexity: number,
    functionCount: number,
    linesOfCode: number
  ): number {
    const base = 100;
    const complexityPenalty = cyclomaticComplexity * 2;
    const functionPenalty = functionCount > 10 ? (functionCount - 10) * 1.5 : 0;
    const locPenalty = linesOfCode > 300 ? (linesOfCode - 300) * 0.05 : 0;
    
    const totalPenalty = complexityPenalty + functionPenalty + locPenalty;
    const index = Math.max(0, Math.min(100, base - totalPenalty));
    
    return Math.round(index);
  }

  // 注释：此方法未被使用，JavaScriptAnalyzer已有自己的实现
  // analyzeJavaScript(code: string): TSAnalysisResult {
  //   const sourceFile  = this.parseCode(code);

  //   // 检查语法错误
  //   const syntaxErrors = this.getSyntaxErrors(code);
  //   if (syntaxErrors.length > 0) {
  //     console.warn("JavaScript syntax errors detected:", syntaxErrors);
  //   }

  //   // 复用TypeScript分析器的复杂度分析逻辑
  //   const complexityReport = this.analyzeComplexity(sourceFile);

  //   return {
  //     ...complexityReport,
  //     errors: syntaxErrors,
  //   };
  // }
}
