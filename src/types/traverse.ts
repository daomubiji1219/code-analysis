import * as ts from 'typescript';

/**
 * 节点访问器接口 - 定义访问AST节点时的回调函数
 */
export interface NodeVisitor {
  /**
   * 访问节点前的回调
   * @param node 当前访问的AST节点
   * @param parent 父节点（可选）
   * @returns 返回false可以跳过当前节点的子节点遍历
   */
  visitNode?(node: ts.Node, parent?: ts.Node): boolean | void;

  /**
   * 访问节点后的回调
   * @param node 当前访问的AST节点
   * @param parent 父节点（可选）
   */
  leaveNode?(node: ts.Node, parent?: ts.Node): void;

  /**
   * 访问特定类型节点的回调
   */
  visitFunctionDeclaration?(node: ts.FunctionDeclaration, parent?: ts.Node): boolean | void;
  visitMethodDeclaration?(node: ts.MethodDeclaration, parent?: ts.Node): boolean | void;
  visitVariableDeclaration?(node: ts.VariableDeclaration, parent?: ts.Node): boolean | void;
  visitIfStatement?(node: ts.IfStatement, parent?: ts.Node): boolean | void;
  visitForStatement?(node: ts.ForStatement, parent?: ts.Node): boolean | void;
  visitWhileStatement?(node: ts.WhileStatement, parent?: ts.Node): boolean | void;
  visitSwitchStatement?(node: ts.SwitchStatement, parent?: ts.Node): boolean | void;
  visitTryStatement?(node: ts.TryStatement, parent?: ts.Node): boolean | void;
  visitClassDeclaration?(node: ts.ClassDeclaration, parent?: ts.Node): boolean | void;
  visitInterfaceDeclaration?(node: ts.InterfaceDeclaration, parent?: ts.Node): boolean | void;
  visitTypeAliasDeclaration?(node: ts.TypeAliasDeclaration, parent?: ts.Node): boolean | void;
  visitImportDeclaration?(node: ts.ImportDeclaration, parent?: ts.Node): boolean | void;
  visitExportDeclaration?(node: ts.ExportDeclaration, parent?: ts.Node): boolean | void;
}

/**
 * 遍历选项
 */
export interface TraversalOptions {
  /**
   * 是否包含注释节点
   */
  includeComments?: boolean;

  /**
   * 是否包含JSDoc节点
   */
  includeJSDoc?: boolean;

  /**
   * 最大遍历深度（防止无限递归）
   */
  maxDepth?: number;

  /**
   * 是否跳过类型节点（仅遍历运行时代码）
   */
  skipTypeNodes?: boolean;
}

/**
 * 遍历上下文信息
 */
export interface TraversalContext {
  /**
   * 当前遍历深度
   */
  depth: number;

  /**
   * 节点路径（从根节点到当前节点）
   */
  path: ts.Node[];

  /**
   * 源文件引用
   */
  sourceFile: ts.SourceFile;

  /**
   * 自定义数据存储
   */
  data: Map<string, unknown>;
}