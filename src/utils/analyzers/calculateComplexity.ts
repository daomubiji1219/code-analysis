import * as ts from 'typescript';
import type { FunctionInfo } from "@/types/analysis";

/**
 * 判断节点是否增加圈复杂度
 * @param node AST节点
 * @returns 是否为影响圈复杂度的节点
 */
function isCyclomaticNode(node: ts.Node): boolean {
  // 基本控制流语句
  if (ts.isIfStatement(node) ||
      ts.isWhileStatement(node) ||
      ts.isForStatement(node) ||
      ts.isForInStatement(node) ||
      ts.isForOfStatement(node) ||
      ts.isSwitchStatement(node) ||
      ts.isConditionalExpression(node) ||
      ts.isCatchClause(node)) {
    return true;
  }
  
  // 逻辑运算符 && 和 ||
  if (ts.isBinaryExpression(node)) {
    return node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken ||
           node.operatorToken.kind === ts.SyntaxKind.BarBarToken;
  }
  
  return false;
}

/**
 * 计算认知复杂度增量
 * @param node AST节点
 * @returns 认知复杂度增量值
 */
function calculateCognitiveIncrement(node: ts.Node): number {
  // 嵌套结构（if/while/for）增加认知复杂度
  if (ts.isIfStatement(node) || 
      ts.isWhileStatement(node) || 
      ts.isForStatement(node) ||
      ts.isForInStatement(node) ||
      ts.isForOfStatement(node)) {
    return 1;
  }
  
  // 逻辑运算符（&&/||）增加认知复杂度
  if (ts.isBinaryExpression(node)) {
    if (node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken ||
        node.operatorToken.kind === ts.SyntaxKind.BarBarToken) {
      return 1;
    }
  }
  
  return 0;
}

/**
 * 计算函数节点内部的复杂度（圈复杂度、认知复杂度）
 * @param functionNode 函数/方法节点
 * @param sourceFile AST源文件
 * @returns 函数节点的复杂度信息
 */
function calculateFunctionNodeComplexity(functionNode: ts.FunctionDeclaration | ts.MethodDeclaration | ts.FunctionExpression | ts.ArrowFunction, sourceFile: ts.SourceFile): FunctionInfo {
  // 提取函数基础信息
  const functionName = functionNode.name?.getText() || 'anonymous';
  const startPos = functionNode.getStart();
  const endPos = functionNode.getEnd();
  const startLine = sourceFile.getLineAndCharacterOfPosition(startPos).line + 1;
  const endLine = sourceFile.getLineAndCharacterOfPosition(endPos).line + 1;
  const parameters = functionNode.parameters.length;

  // 初始化复杂度计数器
  let cyclomatic = 1; // 圈复杂度基础值为1
  let cognitive = 0;

  // 遍历函数体内部节点计算复杂度
  const visitFunctionBody = (childNode: ts.Node) => {
    if (isCyclomaticNode(childNode)) {
      cyclomatic++;
    }
    cognitive += calculateCognitiveIncrement(childNode);
    // 递归遍历子节点
    ts.forEachChild(childNode, visitFunctionBody);
  };

  // 处理函数体
  if (functionNode.body) {
    visitFunctionBody(functionNode.body);
  }

  return {
    name: functionName,
    cyclomaticComplexity: cyclomatic,
    cognitiveComplexity: cognitive,
    startLine,
    endLine,
    parameters
  };
}

/**
 * 遍历AST，计算所有函数/方法节点的复杂度
 * @param sourceFile 解析后的AST源文件
 * @returns 所有函数/方法节点的复杂度信息列表
 */
function calculateAllFunctionComplexities(sourceFile: ts.SourceFile): FunctionInfo[] {
  const functionInfos: FunctionInfo[] = [];

  // 遍历AST识别函数/方法节点
  const visit = (node: ts.Node) => {
    // 识别函数声明或方法声明节点
    if (ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node)) {
      // 计算当前函数节点的复杂度并收集
      const funcInfo = calculateFunctionNodeComplexity(node, sourceFile);
      functionInfos.push(funcInfo);
    }
    // 继续遍历其他节点
    ts.forEachChild(node, visit);
  };

  // 启动AST遍历
  visit(sourceFile);

  return functionInfos;
}

export {
  isCyclomaticNode,
  calculateCognitiveIncrement,
  calculateFunctionNodeComplexity,
  calculateAllFunctionComplexities
};