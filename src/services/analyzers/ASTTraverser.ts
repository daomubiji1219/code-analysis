// AST遍历器 - 封装递归遍历逻辑，支持访问器模式
import * as ts from "typescript";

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

/**
 * AST遍历器类 - 提供灵活的AST遍历功能
 */
export class ASTTraverser {
  private options: TraversalOptions;
  private context: TraversalContext;

  constructor(options: TraversalOptions = {}) {
    this.options = {
      includeComments: false,
      includeJSDoc: false,
      maxDepth: 1000,
      skipTypeNodes: false,
      ...options
    };
    
    this.context = {
      depth: 0,
      path: [],
      sourceFile: null as unknown as ts.SourceFile,
      data: new Map()
    };
  }

  /**
   * 遍历源文件
   * @param sourceFile TypeScript源文件
   * @param visitor 节点访问器
   */
  traverse(sourceFile: ts.SourceFile, visitor: NodeVisitor): void {
    this.context.sourceFile = sourceFile;
    this.context.depth = 0;
    this.context.path = [];
    this.context.data.clear();

    this.visitNode(sourceFile, visitor);
  }

  /**
   * 遍历单个节点及其子节点
   * @param node 要遍历的节点
   * @param visitor 节点访问器
   * @param parent 父节点
   */
  traverseNode(node: ts.Node, visitor: NodeVisitor, parent?: ts.Node): void {
    this.visitNode(node, visitor, parent);
  }

  /**
   * 获取当前遍历上下文
   */
  getContext(): Readonly<TraversalContext> {
    return { ...this.context };
  }

  /**
   * 设置上下文数据
   */
  setContextData(key: string, value: unknown): void {
    this.context.data.set(key, value);
  }

  /**
   * 获取上下文数据
   */
  getContextData<T>(key: string): T | undefined {
    return this.context.data.get(key) as T | undefined;
  }

  /**
   * 内部节点访问方法
   */
  private visitNode(node: ts.Node, visitor: NodeVisitor, parent?: ts.Node): void {
    // 检查遍历深度限制
    if (this.context.depth >= this.options.maxDepth!) {
      return;
    }

    // 跳过类型节点（如果配置了）
    if (this.options.skipTypeNodes && this.isTypeNode(node)) {
      return;
    }

    // 更新上下文
    this.context.depth++;
    this.context.path.push(node);

    try {
      // 调用通用访问器
      let shouldContinue = true;
      if (visitor.visitNode) {
        const result = visitor.visitNode(node, parent);
        if (result === false) {
          shouldContinue = false;
        }
      }

      // 调用特定类型的访问器
      if (shouldContinue) {
        shouldContinue = this.callSpecificVisitor(node, visitor, parent);
      }

      // 递归遍历子节点
      if (shouldContinue) {
        this.visitChildren(node, visitor);
      }

      // 调用离开节点的回调
      if (visitor.leaveNode) {
        visitor.leaveNode(node, parent);
      }
    } finally {
      // 恢复上下文
      this.context.depth--;
      this.context.path.pop();
    }
  }

  /**
   * 调用特定类型的访问器
   */
  private callSpecificVisitor(node: ts.Node, visitor: NodeVisitor, parent?: ts.Node): boolean {
    let shouldContinue = true;

    // 根据节点类型调用相应的访问器
    if (ts.isFunctionDeclaration(node) && visitor.visitFunctionDeclaration) {
      const result = visitor.visitFunctionDeclaration(node, parent);
      if (result === false) shouldContinue = false;
    } else if (ts.isMethodDeclaration(node) && visitor.visitMethodDeclaration) {
      const result = visitor.visitMethodDeclaration(node, parent);
      if (result === false) shouldContinue = false;
    } else if (ts.isVariableDeclaration(node) && visitor.visitVariableDeclaration) {
      const result = visitor.visitVariableDeclaration(node, parent);
      if (result === false) shouldContinue = false;
    } else if (ts.isIfStatement(node) && visitor.visitIfStatement) {
      const result = visitor.visitIfStatement(node, parent);
      if (result === false) shouldContinue = false;
    } else if (ts.isForStatement(node) && visitor.visitForStatement) {
      const result = visitor.visitForStatement(node, parent);
      if (result === false) shouldContinue = false;
    } else if (ts.isWhileStatement(node) && visitor.visitWhileStatement) {
      const result = visitor.visitWhileStatement(node, parent);
      if (result === false) shouldContinue = false;
    } else if (ts.isSwitchStatement(node) && visitor.visitSwitchStatement) {
      const result = visitor.visitSwitchStatement(node, parent);
      if (result === false) shouldContinue = false;
    } else if (ts.isTryStatement(node) && visitor.visitTryStatement) {
      const result = visitor.visitTryStatement(node, parent);
      if (result === false) shouldContinue = false;
    } else if (ts.isClassDeclaration(node) && visitor.visitClassDeclaration) {
      const result = visitor.visitClassDeclaration(node, parent);
      if (result === false) shouldContinue = false;
    } else if (ts.isInterfaceDeclaration(node) && visitor.visitInterfaceDeclaration) {
      const result = visitor.visitInterfaceDeclaration(node, parent);
      if (result === false) shouldContinue = false;
    } else if (ts.isTypeAliasDeclaration(node) && visitor.visitTypeAliasDeclaration) {
      const result = visitor.visitTypeAliasDeclaration(node, parent);
      if (result === false) shouldContinue = false;
    } else if (ts.isImportDeclaration(node) && visitor.visitImportDeclaration) {
      const result = visitor.visitImportDeclaration(node, parent);
      if (result === false) shouldContinue = false;
    } else if (ts.isExportDeclaration(node) && visitor.visitExportDeclaration) {
      const result = visitor.visitExportDeclaration(node, parent);
      if (result === false) shouldContinue = false;
    }

    return shouldContinue;
  }

  /**
   * 遍历子节点
   */
  private visitChildren(node: ts.Node, visitor: NodeVisitor): void {
    ts.forEachChild(node, (child) => {
      this.visitNode(child, visitor, node);
    });

    // 如果需要包含注释，处理注释节点
    if (this.options.includeComments) {
      this.visitComments(node);
    }
  }

  /**
   * 访问注释节点
   */
  private visitComments(node: ts.Node): void {
    const sourceFile = this.context.sourceFile;
    if (!sourceFile) return;

    // 获取前导注释
    const leadingComments = ts.getLeadingCommentRanges(sourceFile.text, node.getFullStart());
    if (leadingComments) {
      // 这里可以创建虚拟的注释节点并访问
      // 为了简化，暂时跳过
    }

    // 获取尾随注释
    const trailingComments = ts.getTrailingCommentRanges(sourceFile.text, node.getEnd());
    if (trailingComments) {
      // 这里可以创建虚拟的注释节点并访问
      // 为了简化，暂时跳过
    }
  }

  /**
   * 判断是否为类型节点
   */
  private isTypeNode(node: ts.Node): boolean {
    return ts.isTypeNode(node) || 
           ts.isTypeAliasDeclaration(node) || 
           ts.isInterfaceDeclaration(node) || 
           ts.isTypeParameterDeclaration(node);
  }

  /**
   * 静态工具方法：创建简单的函数访问器
   */
  static createFunctionVisitor(callback: (node: ts.Node, context: TraversalContext) => void): NodeVisitor {
    return {
      visitNode: (node) => {
        // 这里需要访问遍历器实例的上下文，暂时简化实现
        callback(node, {
          depth: 0,
          path: [],
          sourceFile: node.getSourceFile(),
          data: new Map()
        });
      }
    };
  }

  /**
   * 静态工具方法：创建复杂度分析访问器
   */
  static createComplexityVisitor(): NodeVisitor {
    return {
      visitIfStatement: () => { /* 增加复杂度 */ },
      visitForStatement: () => { /* 增加复杂度 */ },
      visitWhileStatement: () => { /* 增加复杂度 */ },
      visitSwitchStatement: () => { /* 增加复杂度 */ },
      visitTryStatement: () => { /* 增加复杂度 */ },
      
      // 可以通过上下文数据获取结果
      leaveNode: (node) => {
        if (ts.isSourceFile(node)) {
          // 遍历完成，可以获取复杂度结果
        }
      }
    };
  }

  /**
   * 静态工具方法：创建函数收集访问器
   */
  static createFunctionCollector(): { visitor: NodeVisitor; functions: ts.FunctionLikeDeclaration[] } {
    const functions: ts.FunctionLikeDeclaration[] = [];
    
    const visitor: NodeVisitor = {
      visitFunctionDeclaration: (node) => {
        functions.push(node);
      },
      visitMethodDeclaration: (node) => {
        functions.push(node);
      }
    };

    return { visitor, functions };
  }

  /**
   * 静态工具方法：收集源文件中的所有函数
   */
  static collectFunctions(sourceFile: ts.SourceFile): ts.FunctionLikeDeclaration[] {
    const functions: ts.FunctionLikeDeclaration[] = [];
    const traverser = new ASTTraverser();
    
    const visitor: NodeVisitor = {
      visitFunctionDeclaration: (node) => {
        functions.push(node);
      },
      visitMethodDeclaration: (node) => {
        functions.push(node);
      }
    };

    traverser.traverse(sourceFile, visitor);
    return functions;
  }
}