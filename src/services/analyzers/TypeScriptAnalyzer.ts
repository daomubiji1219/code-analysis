import * as ts from "typescript";
import type { ComplexityReport, FunctionInfo, TSAnalysisResult } from "@/types/analysis";
import { BaseAnalyzer } from './BaseAnalyzer';
import { TypeScriptSyntaxChecker } from './SyntaxChecker/TypeScriptSyntaxChecker';
import { ASTTraverser } from './ASTTraverser';
import type { NodeVisitor } from "@/types/traverse";
import { extractFunctions } from "@/utils/analyzers/extractFunctionInfo";
import { analyzeCodeSmells } from "@/services/analyzers/CodeSmell/index";
import { SecurityChecker } from './SecurityChecker';

//源文件，语法错误，遍历节点，复杂度分析

export class TypeScriptAnalyzer extends BaseAnalyzer {
  private syntaxChecker: TypeScriptSyntaxChecker;
  private astTraverser: ASTTraverser;

  constructor() {
    super();
    this.syntaxChecker = new TypeScriptSyntaxChecker();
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
    let cyclomaticComplexity = 1; // 圈复杂度初始值为1
    let cognitiveComplexity = 0; // 认知复杂度初始值为0
    const functions: FunctionInfo[] = extractFunctions(sourceFile);
    
    //visitor对象包含普通节点处理，函数节点处理，方法节点处理
    const visitor: NodeVisitor = {
      visitNode: (node) => {
        // 计算圈复杂度
        if (this.isComplexityNode(node)) {
          cyclomaticComplexity++;
        }

        // 计算认知复杂度（简化版）
        if (ts.isIfStatement(node) || ts.isSwitchStatement(node)) {
          cognitiveComplexity += 1;
        }
        // 检查是否为嵌套的条件语句
        if (ts.isIfStatement(node) && ts.isIfStatement(node.thenStatement)) {
          // 假设已实现嵌套条件判断
          cognitiveComplexity += 1;
        }
      },
      
    //   visitFunctionDeclaration: (node) => {
    //     const funcInfo = extractFunctions(node);
    //     // 为函数单独计算圈复杂度（简化版）
    //     funcInfo.cyclomaticComplexity = this.calculateFunctionComplexity(node);
    //     functions.push(funcInfo);
    //   },
      
    //   visitMethodDeclaration: (node) => {
    //     const funcInfo = extractFunctions(node);
    //     // 为函数单独计算圈复杂度（简化版）
    //     funcInfo.cyclomaticComplexity = this.calculateFunctionComplexity(node);
    //     functions.push(funcInfo);
    //   }
    };

    // 使用ASTTraverser进行遍历
    this.astTraverser.traverse(sourceFile, visitor);

    return {
      cyclomaticComplexity,
      cognitiveComplexity,
      functions,
      maintainabilityIndex: this.calculateMaintainabilityIndex(
        cyclomaticComplexity,
        functions.length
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
   * @returns 语法错误信息列表
   */
  getSyntaxErrors(code: string): string[] {
    // 使用专门的语法检查器
    const basicSyntaxErrors = this.syntaxChecker.checkBasicSyntax(code);
    const codeStyleIssues = this.syntaxChecker.checkCodeStyle(code);
    const typeIssues = this.syntaxChecker.checkTypeIssues(code);
    
    // 合并所有错误并转换为字符串格式
    const allErrors = [...basicSyntaxErrors, ...codeStyleIssues, ...typeIssues];
    
    return allErrors.map(error => {
      const severityPrefix = error.severity === 'error' ? 'Error' : 
                            error.severity === 'warning' ? 'Warning' : 'Info';
      return `${severityPrefix} (Line ${error.line}, Col ${error.column}): ${error.message}`;
    });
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
   * 计算可维护性指数（简化版）
   * @param cyclomaticComplexity 圈复杂度
   * @param functionCount 函数数量
   * @returns 可维护性指数（0-100）
   */
  private calculateMaintainabilityIndex(
    cyclomaticComplexity: number,
    functionCount: number
  ): number {
    // 简化公式：圈复杂度和函数数量越低，可维护性越高
    const base = 100;
    const complexityPenalty = cyclomaticComplexity * 2;
    const functionPenalty = functionCount * 1.5;
    const index = Math.max(
      0,
      Math.min(100, base - complexityPenalty - functionPenalty)
    );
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
