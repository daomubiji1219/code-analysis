// services/analyzers/CodeSmell/DuplicativeCodeChecker.ts
import * as ts from "typescript";
import type { CodeSmell } from "@/types/analysis";

/**
 * 重复代码检测器 - 检测重复的代码块
 */
function detectDuplicativeCode(code: string): CodeSmell[] {
  const codeSmells: CodeSmell[] = [];
  
  try {
    // 解析代码为AST
    const sourceFile = ts.createSourceFile(
      "temp.ts",
      code,
      ts.ScriptTarget.Latest,
      true
    );

    // 收集代码块信息
    const codeBlocks = new Map<string, { lines: number[]; nodes: ts.Node[] }>();
    const lines = code.split('\n');

    // 遍历AST收集函数和代码块
    function visit(node: ts.Node) {
      // 检查函数体
      if (ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node)) {
        if (node.body && ts.isBlock(node.body)) {
          const blockText = getNodeText(node.body);
          const normalizedText = normalizeCode(blockText);
          
          if (normalizedText.length > 200) { // 只检查较长的代码块（提高阈值）
            const startLine = sourceFile.getLineAndCharacterOfPosition(node.body.getStart()).line + 1;
            
            if (!codeBlocks.has(normalizedText)) {
              codeBlocks.set(normalizedText, { lines: [], nodes: [] });
            }
            
            const blockInfo = codeBlocks.get(normalizedText)!;
            blockInfo.lines.push(startLine);
            blockInfo.nodes.push(node);
          }
        }
      }
      
      // 检查语句块（至少10个语句）
      if (ts.isBlock(node) && node.statements.length >= 10) {
        const blockText = getNodeText(node);
        const normalizedText = normalizeCode(blockText);
        
        if (normalizedText.length > 100) { // 提高最小长度要求
          const startLine = sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1;
          
          if (!codeBlocks.has(normalizedText)) {
            codeBlocks.set(normalizedText, { lines: [], nodes: [] });
          }
          
          const blockInfo = codeBlocks.get(normalizedText)!;
          blockInfo.lines.push(startLine);
          blockInfo.nodes.push(node);
        }
      }
      
      ts.forEachChild(node, visit);
    }

    // 获取节点的文本内容
    function getNodeText(node: ts.Node): string {
      return code.substring(node.getStart(), node.getEnd());
    }

    // 标准化代码（移除空白和注释）
    function normalizeCode(text: string): string {
      return text
        .replace(/\/\*[\s\S]*?\*\//g, '') // 移除块注释
        .replace(/\/\/.*$/gm, '') // 移除行注释
        .replace(/\s+/g, ' ') // 标准化空白
        .trim();
    }

    // 检查相似的代码行序列
    function checkSimilarLines() {
      const lineGroups = new Map<string, number[]>();
      
      lines.forEach((line, index) => {
        const normalizedLine = normalizeCode(line);
        if (normalizedLine.length > 20) { // 只检查较长的行
          if (!lineGroups.has(normalizedLine)) {
            lineGroups.set(normalizedLine, []);
          }
          lineGroups.get(normalizedLine)!.push(index + 1);
        }
      });
      
      // 检查连续重复的行序列（至少10行）
      for (let i = 0; i < lines.length - 9; i++) {
        const sequence = lines.slice(i, i + 10).map(normalizeCode).join('|');
        if (sequence.length > 200) { // 提高最小长度要求
          let duplicateStart = -1;
          
          for (let j = i + 10; j < lines.length - 9; j++) {
            const compareSequence = lines.slice(j, j + 10).map(normalizeCode).join('|');
            if (sequence === compareSequence) {
              duplicateStart = j + 1;
              break;
            }
          }
          
          if (duplicateStart > 0) {
            codeSmells.push({
              type: 'duplicate-lines',
              severity: 'warning',
              message: `Duplicate code sequence found (lines ${i + 1}-${i + 10} and ${duplicateStart}-${duplicateStart + 9})`,
              line: i + 1,
              suggestion: 'Extract the duplicate code into a reusable function or method'
            });
          }
        }
      }
    }

    visit(sourceFile);
    checkSimilarLines();

    // 检查重复的代码块
    codeBlocks.forEach((blockInfo) => {
      if (blockInfo.lines.length > 1) {
        const firstLine = Math.min(...blockInfo.lines);
        
        codeSmells.push({
          type: 'duplicate-block',
          severity: 'warning',
          message: `Duplicate code block found at lines: ${blockInfo.lines.join(', ')}`,
          line: firstLine,
          suggestion: 'Extract the duplicate code into a reusable function, method, or utility'
        });
      }
    });

  } catch (error) {
    // 如果解析失败，返回空数组
    console.warn('Duplicate code analysis failed:', error);
  }

  return codeSmells;
}

export { detectDuplicativeCode };