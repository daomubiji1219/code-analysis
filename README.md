# AI 代码审查工具 (AI Code Reviewer)

一个基于 React + TypeScript 的智能代码审查平台，集成了本地静态分析和 AI 智能分析功能，为开发者提供全面的代码质量评估和优化建议。

## 🚀 项目概述

### 核心功能
- **多语言支持**: 支持 TypeScript、JavaScript、JSX、TSX 等主流前端语言
- **智能代码分析**: 结合本地静态分析和 AI 分析，提供双重代码质量保障
- **实时编辑器**: 基于 Monaco Editor 的代码编辑器，支持语法高亮和智能提示
- **复杂度分析**: 计算圈复杂度、认知复杂度和可维护性指数
- **安全检测**: 识别潜在的安全漏洞和风险代码
- **性能优化建议**: AI 驱动的性能优化和代码改进建议
- **缓存机制**: 智能缓存分析结果，提升用户体验
- **主题切换**: 支持明暗主题切换
- **用户认证**: 完整的用户登录注册系统

### 技术特色
- **模块化架构**: 采用 Redux Toolkit 进行状态管理，组件化设计
- **工厂模式**: 可扩展的分析器工厂，支持新语言快速接入
- **Web Workers**: 后台处理代码解析，避免阻塞主线程
- **缓存优化**: 基于内容哈希的智能缓存系统
- **响应式设计**: 适配桌面和移动端设备

## 🏗️ 项目架构

### 目录结构
```
src/
├── components/          # 通用组件
│   ├── AnalysisReport/  # 分析报告组件
│   ├── Auth/           # 认证相关组件
│   ├── Cache/          # 缓存管理组件
│   ├── Charts/         # 图表和数据展示组件
│   ├── CodeEditor/     # 代码编辑器组件
│   └── Layout/         # 布局组件
├── features/           # 功能模块
│   ├── ai-suggestions/ # AI 建议页面
│   ├── analysis/       # 分析功能
│   ├── editor/         # 编辑器页面
│   └── report/         # 报告页面
├── services/           # 服务层
│   ├── AIService/      # AI 服务集成
│   ├── analyzers/      # 代码分析器
│   ├── authService.ts  # 认证服务
│   ├── cacheService.ts # 缓存服务
│   └── parserService.ts# 解析服务
├── store/              # Redux 状态管理
│   ├── slices/         # Redux 切片
│   ├── actions/        # 动作定义
│   ├── reducers/       # 减速器
│   └── selectors/      # 选择器
├── types/              # TypeScript 类型定义
├── utils/              # 工具函数
├── workers/            # Web Workers
└── theme/              # 主题配置
```

### 核心架构模式

#### 1. 分析器架构 (Analyzer Architecture)
采用**工厂模式**和**模板方法模式**设计的可扩展分析器系统：

```typescript
// 抽象基类
abstract class BaseAnalyzer {
  abstract analyze(code: string): AnalysisResult;
  abstract getLanguageName(): string;
  abstract getSupportedExtensions(): string[];
}

// 具体实现
class TypeScriptAnalyzer extends BaseAnalyzer { ... }
class JavaScriptAnalyzer extends BaseAnalyzer { ... }

// 工厂类
class AnalyzerFactory {
  static getAnalyzer(language: SupportedLanguage): BaseAnalyzer;
  static getAnalyzerByExtension(filename: string): BaseAnalyzer;
}
```

#### 2. 状态管理架构
基于 **Redux Toolkit** 的集中式状态管理：

```typescript
// 主要状态切片
- editorSlice: 编辑器状态（代码、语言、分析结果）
- uiSlice: UI 状态（主题、侧边栏状态）
- authSlice: 认证状态（用户信息、登录状态）
```

#### 3. 服务层架构
- **ParserService**: 统一的代码解析服务入口
- **AIService**: AI 分析服务集成（DeepSeek API）
- **CacheService**: 智能缓存管理
- **AuthService**: 用户认证服务

## 🛠️ 技术栈

### 前端框架
- **React 19.1.0**: 用户界面构建
- **TypeScript 5.8.3**: 类型安全的 JavaScript
- **Vite 7.0.0**: 现代化构建工具

### UI 组件库
- **Ant Design 5.26.2**: 企业级 UI 设计语言
- **Monaco Editor**: VS Code 同款代码编辑器
- **Lucide React**: 现代图标库
- **Recharts**: 数据可视化图表库

### 状态管理
- **Redux Toolkit 2.8.2**: 现代化 Redux 状态管理
- **React Redux 9.2.0**: React-Redux 绑定

### 路由管理
- **React Router DOM 7.7.0**: 声明式路由

### 代码分析
- **Babel Parser**: JavaScript/TypeScript AST 解析
- **TypeScript Compiler API**: TypeScript 类型检查

### 网络请求
- **Axios 1.11.0**: HTTP 客户端

### 测试框架
- **Vitest**: 现代化测试框架
- **Testing Library**: React 组件测试
- **jsdom**: DOM 环境模拟

### 开发工具
- **ESLint**: 代码质量检查
- **TypeScript ESLint**: TypeScript 专用 ESLint 规则

## 📋 功能详解

### 1. 代码编辑器 (Editor)
- **Monaco Editor 集成**: 提供 VS Code 级别的编辑体验
- **语法高亮**: 支持多种编程语言
- **智能提示**: 代码自动补全和错误提示
- **文件上传**: 支持拖拽上传代码文件
- **语言检测**: 自动识别代码语言类型

### 2. 代码分析 (Analysis)
#### 本地静态分析
- **圈复杂度 (Cyclomatic Complexity)**: 衡量代码逻辑复杂度
- **认知复杂度 (Cognitive Complexity)**: 评估代码理解难度
- **可维护性指数**: 综合评估代码可维护性
- **函数分析**: 详细的函数级别复杂度分析
- **语法错误检测**: 实时语法错误识别
- **安全漏洞扫描**: 识别常见安全问题

#### AI 智能分析
- **DeepSeek API 集成**: 利用大语言模型进行深度代码分析
- **智能建议**: AI 驱动的代码优化建议
- **性能优化**: 性能瓶颈识别和改进方案
- **代码质量评估**: 综合代码质量评分
- **最佳实践建议**: 基于行业标准的代码改进建议

### 3. 分析报告 (Report)
- **复杂度概览**: 可视化展示代码复杂度指标
- **函数详情表**: 详细的函数级别分析结果
- **安全问题列表**: 安全漏洞和风险点展示
- **代码异味检测**: 识别代码中的不良模式
- **趋势分析**: 代码质量变化趋势

### 4. 缓存系统 (Cache)
- **智能哈希**: 基于代码内容和语言的哈希缓存
- **过期管理**: 自动清理过期缓存（默认24小时）
- **持久化存储**: localStorage 本地存储
- **缓存统计**: 详细的缓存使用统计
- **手动管理**: 支持手动清理和配置

### 5. 用户系统 (Authentication)
- **用户注册/登录**: 完整的用户认证流程
- **权限控制**: 基于角色的访问控制
- **个人资料**: 用户信息管理
- **会话管理**: 安全的会话状态管理

## 🚀 快速开始

### 环境要求
- Node.js >= 18.0.0
- pnpm >= 8.0.0 (推荐)

### 安装依赖
```bash
# 克隆项目
git clone <repository-url>
cd ai-code-reviewer

# 安装依赖
pnpm install
```

### 开发环境
```bash
# 启动开发服务器
pnpm dev

# 运行测试
pnpm test

# 运行测试 UI
pnpm test:ui

# 代码检查
pnpm lint
```

### 生产构建
```bash
# 构建项目
pnpm build

# 预览构建结果
pnpm preview
```

## 🔧 配置说明

### 环境变量
创建 `.env.local` 文件配置环境变量：
```env
# AI 服务配置
VITE_DEEPSEEK_API_KEY=your_api_key_here
VITE_DEEPSEEK_BASE_URL=https://api.deepseek.com

# 应用配置
VITE_APP_TITLE=AI Code Reviewer
VITE_APP_VERSION=1.0.0
```

### 缓存配置
在 `src/services/cacheService.ts` 中可以调整缓存参数：
```typescript
const CACHE_CONFIG = {
  maxSize: 100,        // 最大缓存条目数
  ttl: 24 * 60 * 60 * 1000, // 过期时间（毫秒）
  storageKey: 'ai-code-reviewer-cache'
};
```

## 🧪 测试

### 测试覆盖
- 组件单元测试
- 服务层集成测试
- Redux 状态管理测试
- 分析器功能测试

### 运行测试
```bash
# 运行所有测试
pnpm test

# 运行测试并生成覆盖率报告
pnpm test:coverage

# 交互式测试 UI
pnpm test:ui
```

## 🔄 扩展开发

### 添加新的编程语言支持
1. 创建新的分析器类继承 `BaseAnalyzer`
2. 实现必要的抽象方法
3. 在 `AnalyzerFactory` 中注册新分析器
4. 更新类型定义

### 添加新的分析功能
1. 扩展 `AnalysisResult` 类型定义
2. 在相应的分析器中实现新功能
3. 更新 UI 组件展示新的分析结果

### 集成新的 AI 服务
1. 在 `src/services/AIService/` 中添加新的服务实现
2. 更新 `AIIntegrationService` 类
3. 配置相应的环境变量

## 📊 性能优化

### 已实现的优化
- **代码分割**: 路由级别的懒加载
- **Web Workers**: 后台处理代码解析
- **智能缓存**: 避免重复分析
- **虚拟滚动**: 大数据列表优化
- **防抖处理**: 减少不必要的 API 调用

### 性能监控
- 分析耗时统计
- 缓存命中率监控
- 内存使用情况跟踪

## 🔒 安全考虑

### 数据安全
- 代码内容不会被永久存储
- API 密钥安全管理
- 用户数据加密传输

### 隐私保护
- 本地优先的分析策略
- 可选的 AI 分析功能
- 透明的数据使用政策

## 🤝 贡献指南

### 开发流程
1. Fork 项目
2. 创建功能分支
3. 提交代码变更
4. 编写测试用例
5. 提交 Pull Request

### 代码规范
- 遵循 ESLint 配置
- 使用 TypeScript 严格模式
- 编写完整的类型定义
- 添加必要的注释和文档

## 📝 更新日志

### v1.0.0 (当前版本)
- ✨ 初始版本发布
- 🚀 支持 TypeScript/JavaScript 代码分析
- 🤖 集成 AI 智能分析
- 💾 实现智能缓存系统
- 🎨 现代化 UI 设计
- 🔐 用户认证系统

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

- [React](https://reactjs.org/) - 用户界面库
- [Ant Design](https://ant.design/) - UI 组件库
- [Monaco Editor](https://microsoft.github.io/monaco-editor/) - 代码编辑器
- [DeepSeek](https://www.deepseek.com/) - AI 分析服务
- [Babel](https://babeljs.io/) - JavaScript 编译器

---

**AI Code Reviewer** - 让代码审查更智能，让开发更高效！ 🚀
