import * as ts from "typescript";
import type{ FunctionInfo } from "@/types/analysis";
import { calculateFunctionNodeComplexity } from "@/utils/analyzers/calculateComplexity";

export function extractFunctions(code:string):FunctionInfo[];
export function extractFunctions(node:ts.Node):FunctionInfo[];

export function extractFunctions(input: string|ts.Node): FunctionInfo[] {
  const functions: FunctionInfo[] = [];
  let rootNode:string|ts.Node
  let sourceFile:ts.SourceFile|undefined;
  // 创建AST源文件
  if(typeof input === 'string'){
    sourceFile = ts.createSourceFile(
      "temp.ts",
      input,
      ts.ScriptTarget.Latest,
      true
    );
    rootNode = sourceFile;
  }else{
    rootNode = input;
    sourceFile = input.getSourceFile()||undefined;
  }

  // 遍历AST节点，识别函数/方法
   const visit = (node: ts.Node) => {
    // 处理函数声明（函数、方法、箭头函数等）
    if (
      ts.isFunctionDeclaration(node) ||
      ts.isMethodDeclaration(node) ||
      ts.isFunctionExpression(node) ||
      ts.isArrowFunction(node)
    ) {
      // 获取函数名称（匿名函数用"anonymous"标识）
      const functionName = node.name?.getText() || "anonymous";
      // 获取函数起始行和结束行
      const startLine =
        sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1; // 转换为1-based行号
      const endLine =
        sourceFile.getLineAndCharacterOfPosition(node.getEnd()).line + 1;
      // 提取参数列表
      const parameters = node.parameters.length;
      // 计算函数圈复杂度
      const functionComplexity = calculateFunctionNodeComplexity(node,sourceFile);
      const cyclomaticComplexity = functionComplexity.cyclomaticComplexity;
      const cognitiveComplexity = functionComplexity.cognitiveComplexity;
      functions.push({
        name: functionName,
        startLine,
        endLine,
        parameters,
        cyclomaticComplexity,
        cognitiveComplexity,
      });
    }
    // 递归遍历子节点
    ts.forEachChild(node, visit);
  };

  visit(rootNode);
  return functions;
}

