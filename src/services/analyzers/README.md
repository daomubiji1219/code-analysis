# 解析器模块 (Analyzers) 架构文档
extractFunctions
## 概述

解析器模块是AI代码审查工具的核心组件，负责分析TypeScript和JavaScript代码的复杂度、语法错误和代码质量。该模块采用了工厂模式、模板方法模式和访问者模式等设计模式，提供了可扩展的代码分析框架。

## 目录结构

```
src/services/analyzers/
├── BaseAnalyzer.ts              # 抽象基类
├── AnalyzerFactory.ts           # 工厂类
├── JavaScriptAnalyzer.ts        # JavaScript分析器
├── TypeScriptAnalyzer.ts        # TypeScript分析器
├── ASTTraverser.ts              # AST遍历器
└── SyntaxChecker/               # 语法检查器目录
    ├── JavaScriptSyntaxChecker.ts
    └── TypeScriptSyntaxChecker.ts
```

## 核心组件架构

### 1. 抽象基类 - BaseAnalyzer

`BaseAnalyzer.ts` 是所有分析器的抽象基类，定义了分析器的通用接口和模板方法。

#### 核心职责
- 定义分析器的标准接口
- 提供模板方法模式的执行流程
- 实现通用的预处理和后处理逻辑

#### 主要函数

##### 抽象方法（子类必须实现）
```typescript
// 解析代码的核心方法
abstract analyze(code: string): AnalysisResult | JSAnalysisResult | TSAnalysisResult
// 获取支持的文件扩展名列表
abstract getSupportedExtensions(): string[]
// 获取分析器对应的语言名称
abstract getLanguageName(): string
```

##### 模板方法
```typescript
// 通用的分析流程模板方法，定义了标准的分析流程
protected executeAnalysis(code: string): AnalysisResult | JSAnalysisResult | TSAnalysisResult
```
**作用：** 实现模板方法模式，定义分析的标准流程：预处理 → 分析 → 后处理

##### 钩子方法（可被子类重写）
```typescript
// 代码预处理，默认实现为去除首尾空白
protected preprocessCode(code: string): string
// 结果后处理，默认添加时间戳
protected postprocessResult(result: AnalysisResult | JSAnalysisResult | TSAnalysisResult): AnalysisResult | JSAnalysisResult | TSAnalysisResult
```

### 2. 工厂类 - AnalyzerFactory

`AnalyzerFactory.ts` 实现了工厂模式，负责创建和管理不同类型的分析器实例。

#### 核心职责
- 注册和管理分析器实例
- 根据语言类型或文件扩展名获取对应的分析器
- 自动检测代码语言类型
- 维护文件扩展名与语言的映射关系

#### 主要函数

##### 分析器管理
```typescript
// 注册新的分析器实例到工厂中
static registerAnalyzer(language: SupportedLanguage, analyzer: BaseAnalyzer): void
```
**作用：** 将分析器实例注册到工厂中，同时建立文件扩展名映射

```typescript
// 根据语言类型获取对应的分析器实例
static getAnalyzer(language: SupportedLanguage): BaseAnalyzer
```
**作用：** 根据指定的语言类型返回对应的分析器，如果不支持则抛出异常

```typescript
// 根据文件扩展名自动选择分析器
static getAnalyzerByExtension(filename: string): BaseAnalyzer
```
**作用：** 通过文件名的扩展名自动判断语言类型并返回对应分析器

##### 语言检测
```typescript
// 自动检测代码的语言类型
static detectLanguage(code: string, filename?: string): SupportedLanguage
```
**作用：** 优先根据文件名检测，其次根据代码特征（如TypeScript特有语法）检测语言类型

##### 信息查询
```typescript
// 获取所有支持的语言列表
static getSupportedLanguages(): SupportedLanguage[]
// 获取所有支持的文件扩展名列表
static getSupportedExtensions(): string[]
```

##### 私有辅助方法
```typescript
// 提取文件扩展名
private static getFileExtension(filename: string): string
// 检测代码是否包含TypeScript特征
private static hasTypeScriptFeatures(code: string): boolean
```

### 3. TypeScript分析器 - TypeScriptAnalyzer

`TypeScriptAnalyzer.ts` 专门处理TypeScript代码的分析。

#### 核心职责
- 解析TypeScript代码为AST
- 计算圈复杂度和认知复杂度
- 提取函数信息和复杂度指标
- 检查TypeScript特有的语法错误

#### 主要函数

##### 基础接口实现
```typescript
// 返回分析器名称
getLanguageName(): string
// 返回支持的文件扩展名
getSupportedExtensions(): string[]
// 主要分析入口
analyze(code: string): TSAnalysisResult
```

##### AST解析
```typescript
// 将TypeScript代码解析为AST
parseCode(code: string): ts.SourceFile
```
**作用：** 使用TypeScript编译器API将代码字符串解析为抽象语法树

##### 语法检查
```typescript
// 检查代码语法错误
getSyntaxErrors(code: string): string[]
```
**作用：** 使用专门的语法检查器检查基础语法、代码风格和类型问题

##### AST遍历
```typescript
// 遍历AST节点并执行回调
traverseAST(sourceFile: ts.SourceFile, callback: (node: ts.Node) => void): void
```
**作用：** 使用ASTTraverser遍历AST的每个节点，执行指定的回调函数

##### 复杂度分析
```typescript
// 分析代码复杂度
analyzeComplexity(sourceFile: ts.SourceFile): ComplexityReport
```
**作用：** 计算圈复杂度、认知复杂度、提取函数信息并计算可维护性指数

##### 私有辅助方法
```typescript
// 判断节点是否影响圈复杂度
private isComplexityNode(node: ts.Node): boolean
// 提取函数信息
private extractFunctionInfo(node: ts.FunctionDeclaration | ts.MethodDeclaration): FunctionInfo
// 计算单个函数的圈复杂度
private calculateFunctionComplexity(node: ts.FunctionLikeDeclaration): number
// 计算可维护性指数
private calculateMaintainabilityIndex(cyclomaticComplexity: number, functionCount: number): number
```

### 4. JavaScript分析器 - JavaScriptAnalyzer

`JavaScriptAnalyzer.ts` 专门处理JavaScript代码的分析，复用了TypeScript分析器的核心功能。

#### 核心职责
- 解析JavaScript代码为AST
- 检测ECMAScript版本和模块类型
- 处理JavaScript特有的语法结构
- 复用TypeScript分析器的复杂度计算逻辑

#### 主要函数

##### 基础接口实现
```typescript
// 返回分析器名称
getLanguageName(): string
// 返回支持的文件扩展名
getSupportedExtensions(): string[]
// 主要分析入口
analyze(code: string): JSAnalysisResult
```

##### JavaScript特有解析
```typescript
// 解析JavaScript代码为AST，返回AST和模块类型
parseJsCode(code: string, esVersion: ts.ScriptTarget = ts.ScriptTarget.ES2020): {
  sourceFile: ts.SourceFile;
  moduleType: "commonjs" | "esm" | "script";
}
```
**作用：** 解析JavaScript代码并检测模块类型（CommonJS、ESM或普通脚本）

##### 模块和版本检测
```typescript
// 检测JavaScript模块类型
private detectModuleType(code: string): "commonjs" | "esm" | "script"
```
**作用：** 根据代码中的import/export、require/module.exports等关键字判断模块类型

```typescript
// 检测ECMAScript版本
private detectEsVersion(code: string): ts.ScriptTarget
```
**作用：** 根据代码中使用的语法特征（如class、async/await、可选链等）判断ES版本

```typescript
// 将ScriptTarget转换为版本名称
private getEsVersionName(target: ts.ScriptTarget): string
```
**作用：** 将TypeScript的ScriptTarget枚举值转换为可读的版本名称

##### 语法检查
```typescript
// 获取JavaScript语法错误
getJsSyntaxErrors(sourceFile: ts.SourceFile): string[]
```
**作用：** 使用JavaScript语法检查器检查语法错误和代码风格问题

##### 完整分析流程
```typescript
// 分析JavaScript代码的主要方法
analyzeJavaScript(code: string): JSAnalysisResult
```
**作用：** 执行完整的JavaScript分析流程：版本检测 → AST解析 → 语法检查 → 复杂度分析

##### JavaScript特有节点处理
```typescript
// 处理JavaScript特有的AST节点
private handleJsSpecificNodes(node: ts.Node): void
```
**作用：** 处理var声明、函数表达式、CommonJS导出等JavaScript特有的语法结构

```typescript
// 重写AST遍历方法以处理JavaScript节点
traverseAST(sourceFile: ts.SourceFile, callback: (node: ts.Node) => void): void
```
**作用：** 在遍历AST时额外处理JavaScript特有的节点类型

### 5. AST遍历器 - ASTTraverser

`ASTTraverser.ts` 实现了访问者模式，提供灵活的AST遍历功能。

#### 核心职责
- 递归遍历AST节点
- 支持访问者模式的回调机制
- 提供遍历上下文和选项配置
- 支持特定节点类型的访问器

#### 主要函数

##### 构造和配置
```typescript
// 构造函数，接受遍历选项
constructor(options: TraversalOptions = {})
```
**作用：** 初始化遍历器，设置遍历选项（如是否包含注释、最大深度等）

##### 遍历入口
```typescript
// 遍历整个源文件
traverse(sourceFile: ts.SourceFile, visitor: NodeVisitor): void
```
**作用：** 从源文件根节点开始遍历整个AST

```typescript
// 遍历指定节点及其子节点
traverseNode(node: ts.Node, visitor: NodeVisitor, parent?: ts.Node): void
```
**作用：** 从指定节点开始遍历AST的子树

##### 上下文管理
```typescript
// 获取当前遍历上下文
getContext(): Readonly<TraversalContext>
// 设置上下文数据
setContextData(key: string, value: unknown): void
// 获取上下文数据
getContextData<T>(key: string): T | undefined
```
**作用：** 管理遍历过程中的上下文信息，包括当前深度、节点路径、自定义数据等

##### 私有遍历逻辑
```typescript
// 内部节点访问方法
private visitNode(node: ts.Node, visitor: NodeVisitor, parent?: ts.Node): void
```
**作用：** 实现具体的节点访问逻辑，包括深度检查、类型过滤、访问器调用等

```typescript
// 调用特定类型的访问器
private callSpecificVisitor(node: ts.Node, visitor: NodeVisitor, parent?: ts.Node): boolean
```
**作用：** 根据节点类型调用对应的特定访问器（如visitFunctionDeclaration）

```typescript
// 递归访问子节点
private visitChildren(node: ts.Node, visitor: NodeVisitor): void
```
**作用：** 递归遍历当前节点的所有子节点

```typescript
// 判断是否为类型节点
private isTypeNode(node: ts.Node): boolean
```
**作用：** 判断节点是否为类型相关节点，用于skipTypeNodes选项

### 6. 语法检查器 - SyntaxChecker

#### TypeScriptSyntaxChecker

`TypeScriptSyntaxChecker.ts` 专门检查TypeScript代码的语法和风格问题。

##### 主要函数

```typescript
// 检查基础语法错误
checkBasicSyntax(code: string): AnalysisError[]
```
**作用：** 使用TypeScript编译器检查真正的语法错误，过滤掉模块解析和类型相关错误

```typescript
// 检查TypeScript代码风格
checkCodeStyle(code: string): AnalysisError[]
```
**作用：** 检查代码风格问题，如使用==而非===、使用var而非let/const、any类型使用等

```typescript
// 检查类型相关问题
checkTypeIssues(code: string): AnalysisError[]
```
**作用：** 检查TypeScript特有的类型问题，如缺少类型注解、函数参数类型等

```typescript
// 仅获取语法诊断
private getSyntaxDiagnosticsOnly(sourceFile: ts.SourceFile): ts.Diagnostic[]
```
**作用：** 创建简化的编译器环境，只进行语法检查而不进行语义分析

#### JavaScriptSyntaxChecker

`JavaScriptSyntaxChecker.ts` 专门检查JavaScript代码的语法和风格问题。

##### 主要函数

```typescript
// 检查JavaScript基础语法错误
checkBasicSyntax(code: string): AnalysisError[]
```
**作用：** 使用TypeScript编译器的JavaScript模式检查语法错误

```typescript
// 检查JavaScript代码风格
checkCodeStyle(code: string): AnalysisError[]
```
**作用：** 检查JavaScript特有的代码风格问题，如==使用、var声明、console.log等

```typescript
// 仅获取语法诊断
private getSyntaxDiagnosticsOnly(sourceFile: ts.SourceFile): ts.Diagnostic[]
```
**作用：** 创建JavaScript专用的编译器环境进行语法检查

## 接口和类型定义

### NodeVisitor接口

```typescript
export interface NodeVisitor {
  // 通用节点访问器
  visitNode?(node: ts.Node, parent?: ts.Node): boolean | void;
  // 节点离开时的回调
  leaveNode?(node: ts.Node, parent?: ts.Node): void;
  // 特定节点类型的访问器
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
```

### 分析结果类型

```typescript
// 基础分析错误
export interface AnalysisError {
  line: number;        // 错误所在行号
  column: number;      // 错误所在列号
  length: number;      // 错误长度
  message: string;     // 错误消息
  severity: 'error' | 'warning' | 'info';  // 错误严重程度
}

// 函数信息
export interface FunctionInfo {
  name: string;                // 函数名
  startLine: number;           // 起始行号
  endLine: number;             // 结束行号
  parameters: number;          // 参数个数
  cyclomaticComplexity: number; // 圈复杂度
  cognitiveComplexity: number;  // 认知复杂度
}

// 复杂度报告
export interface ComplexityReport {
  cyclomaticComplexity: number;  // 整体圈复杂度
  cognitiveComplexity: number;   // 整体认知复杂度
  functions: FunctionInfo[];     // 函数列表
  maintainabilityIndex: number;  // 可维护性指数
}

// JavaScript特有的分析结果
export interface JSAnalysisResult extends ComplexityReport {
  esVersion: string;    // ECMAScript版本
  moduleType: 'commonjs' | 'esm' | 'script';  // 模块类型
  errors: string[];     // 错误列表
}

// TypeScript特有的分析结果
export interface TSAnalysisResult extends ComplexityReport {
  errors: string[];     // 错误列表
}
```

## 设计模式应用

### 1. 工厂模式 (Factory Pattern)
- **实现类：** AnalyzerFactory
- **作用：** 根据语言类型或文件扩展名创建对应的分析器实例
- **优势：** 解耦客户端代码与具体分析器类的依赖
- **关键方法：** `getAnalyzer()`, `getAnalyzerByExtension()`, `registerAnalyzer()`

### 2. 模板方法模式 (Template Method Pattern)
- **实现类：** BaseAnalyzer
- **作用：** 定义分析流程的骨架，子类实现具体步骤
- **优势：** 统一分析流程，便于扩展新的分析器
- **关键方法：** `executeAnalysis()`, `preprocessCode()`, `postprocessResult()`

### 3. 访问者模式 (Visitor Pattern)
- **实现类：** ASTTraverser + NodeVisitor接口
- **作用：** 在不修改AST节点类的情况下定义新的操作
- **优势：** 灵活的节点访问机制，支持多种分析需求
- **关键接口：** `NodeVisitor`, `TraversalContext`

## 扩展指南

### 添加新的语言支持

1. **创建新的分析器类**
```typescript
export class NewLanguageAnalyzer extends BaseAnalyzer {
  getLanguageName(): string { return 'newlanguage'; }
  getSupportedExtensions(): string[] { return ['.ext']; }
  analyze(code: string): AnalysisResult {
    // 实现具体的分析逻辑
    // 1. 解析代码为AST
    // 2. 遍历AST计算复杂度
    // 3. 检查语法错误
    // 4. 返回分析结果
  }
}
```

2. **在工厂类中注册**
```typescript
AnalyzerFactory.registerAnalyzer('newlanguage', new NewLanguageAnalyzer());
```

3. **更新类型定义**
```typescript
export type SupportedLanguage = 'typescript' | 'javascript' | 'newlanguage';
```

### 添加新的分析功能

1. **扩展NodeVisitor接口**
```typescript
export interface NodeVisitor {
  // 现有访问器...
  visitNewNodeType?(node: ts.NewNodeType, parent?: ts.Node): boolean | void;
}
```

2. **在ASTTraverser中添加新的访问器调用**
3. **在具体分析器中实现新的分析逻辑**

### 添加新的语法检查规则

1. **在对应的SyntaxChecker中添加新的检查方法**
2. **在checkCodeStyle或checkTypeIssues中调用新的检查方法**
3. **返回符合AnalysisError接口的错误信息**

## 使用示例

```typescript
// 自动检测语言并分析
const analyzer = AnalyzerFactory.getAnalyzerByExtension('example.ts');
const result = analyzer.analyze(code);
console.log('复杂度:', result.cyclomaticComplexity);
console.log('函数列表:', result.functions);

// 手动指定语言
const tsAnalyzer = AnalyzerFactory.getAnalyzer('typescript');
const tsResult = tsAnalyzer.analyze(typescriptCode);

// 语言检测
const detectedLanguage = AnalyzerFactory.detectLanguage(code, 'file.js');
console.log('检测到的语言:', detectedLanguage);

// 获取支持的语言和扩展名
const languages = AnalyzerFactory.getSupportedLanguages();
const extensions = AnalyzerFactory.getSupportedExtensions();
```

## 性能考虑

1. **AST缓存：** 对于相同的代码，可以缓存解析后的AST以提高性能
2. **增量分析：** 对于代码变更，可以只分析变更的部分
3. **并行处理：** 可以并行分析多个文件或函数
4. **内存管理：** 及时释放不再使用的AST节点和分析结果

## 错误处理

1. **语法错误：** 通过SyntaxChecker捕获并报告
2. **运行时错误：** 在分析过程中捕获异常并转换为错误信息
3. **不支持的语言：** 工厂类会抛出明确的错误信息
4. **文件读取错误：** 在上层调用中处理文件IO错误

## 总结

解析器模块通过合理的架构设计和设计模式应用，实现了：
- **可扩展性：** 易于添加新的语言支持和分析功能
- **可维护性：** 清晰的职责分离和模块化设计
- **可复用性：** 通用组件可在不同分析器间共享
- **灵活性：** 支持多种分析需求和自定义扩展
- **性能优化：** 合理的AST遍历和缓存机制

该架构为代码分析提供了坚实的基础，支持复杂度分析、语法检查、代码质量评估等多种功能，是构建代码审查工具的核心基础设施。