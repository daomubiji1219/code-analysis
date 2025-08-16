// services/analyzers/CodeSmell/DeadCodeChecker.ts
import * as ts from "typescript";
import type { CodeSmell } from "@/types/analysis";

/**
 * 死代码检测器 - 检测未使用的变量、函数和导入
 */
function detectDeadCode(code: string): CodeSmell[] {
  const codeSmells: CodeSmell[] = [];
  
  try {
    // 解析代码为AST
    const sourceFile = ts.createSourceFile(
      "temp.ts",
      code,
      ts.ScriptTarget.Latest,
      true
    );

    // 收集所有声明的标识符
    const declarations = new Map<string, { line: number; type: string; node: ts.Node }>();
    // 收集所有使用的标识符
    const usages = new Set<string>();
    // 收集所有导出的标识符
    const exports = new Set<string>();

    // 遍历AST收集声明和使用情况
    function visit(node: ts.Node) {
      // 收集变量声明
      if (ts.isVariableDeclaration(node) && node.name && ts.isIdentifier(node.name)) {
        const name = node.name.text;
        const line = sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1;
        declarations.set(name, { line, type: 'variable', node });
      }
      
      // 收集函数声明
      if (ts.isFunctionDeclaration(node) && node.name) {
        const name = node.name.text;
        const line = sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1;
        declarations.set(name, { line, type: 'function', node });
      }
      
      // 收集导入声明
      if (ts.isImportDeclaration(node) && node.importClause) {
        const line = sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1;
        
        // 默认导入
        if (node.importClause.name) {
          const name = node.importClause.name.text;
          declarations.set(name, { line, type: 'import', node });
        }
        
        // 命名导入
        if (node.importClause.namedBindings && ts.isNamedImports(node.importClause.namedBindings)) {
          node.importClause.namedBindings.elements.forEach(element => {
            const name = element.name.text;
            declarations.set(name, { line, type: 'import', node });
          });
        }
      }
      
      // 收集导出声明
      if (ts.isExportDeclaration(node) && node.exportClause && ts.isNamedExports(node.exportClause)) {
        node.exportClause.elements.forEach(element => {
          const name = element.name.text;
          exports.add(name);
        });
      }
      
      // 收集导出的函数和变量声明
      if (ts.isFunctionDeclaration(node) && node.modifiers && 
          node.modifiers.some((mod: ts.ModifierLike) => mod.kind === ts.SyntaxKind.ExportKeyword) && 
          node.name) {
        exports.add(node.name.text);
      } else if (ts.isVariableStatement(node) && node.modifiers && 
                 node.modifiers.some((mod: ts.ModifierLike) => mod.kind === ts.SyntaxKind.ExportKeyword)) {
        node.declarationList.declarations.forEach(decl => {
          if (decl.name && ts.isIdentifier(decl.name)) {
            exports.add(decl.name.text);
          }
        });
      }
      
      // 收集标识符使用
      if (ts.isIdentifier(node)) {
        // 排除声明位置的标识符
        const parent = node.parent;
        if (!ts.isVariableDeclaration(parent) && 
            !ts.isFunctionDeclaration(parent) &&
            !ts.isImportSpecifier(parent) &&
            !ts.isImportClause(parent)) {
          usages.add(node.text);
        }
      }
      
      ts.forEachChild(node, visit);
    }

    visit(sourceFile);

    // 检查未使用的声明
    declarations.forEach((declaration, name) => {
      if (!usages.has(name) && !exports.has(name)) {
        // 排除一些特殊情况
        if (name.startsWith('_') || // 约定的未使用变量前缀
            name === 'React' || // React导入可能未直接使用
            declaration.type === 'function' && name === 'main') { // main函数
          return;
        }

        codeSmells.push({
          type: `dead-${declaration.type}`,
          severity: declaration.type === 'import' ? 'info' : 'warning',
          message: `Unused ${declaration.type} '${name}'`,
          line: declaration.line,
          suggestion: `Remove the unused ${declaration.type} '${name}' or use it in your code`
        });
      }
    });

  } catch (error) {
    // 如果解析失败，返回空数组
    console.warn('Dead code analysis failed:', error);
  }

  return codeSmells;
}

export { detectDeadCode };