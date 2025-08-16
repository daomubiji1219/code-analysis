import { BaseAnalyzer } from './BaseAnalyzer';
import { TypeScriptAnalyzer } from './TypeScriptAnalyzer';
import { JavaScriptAnalyzer } from './JavaScriptAnalyzer';
import type { SupportedLanguage } from '@/types/analysis';
// import type { ISyntaxAnalyzer, ISecurityAnalyzer, IQualityAnalyzer } from '@/types/analysis';

// export abstract class AbstractAnalyzerFactory{
//   abstract createSyntaxAnalyzer():ISyntaxAnalyzer;
//   abstract createSecurityAnalyzer():ISecurityAnalyzer;
//   abstract createQualityAnalyzer():IQualityAnalyzer;
// }

// class TypeScriptAnalyzerFactory extends AbstractAnalyzerFactory{
//   createSyntaxAnalyzer(): ISyntaxAnalyzer {
//     return new TypeScriptSyntaxAnalyzer();
//   }
//   createSecurityAnalyzer(): ISecurityAnalyzer {
//     return new TypeScriptSecurityAnalyzer();
//   }
//   createQualityAnalyzer(): IQualityAnalyzer {
//     return new TypeScriptQualityAnalyzer();
//   }
// }

// class JavaScriptAnalyzerFactory extends AbstractAnalyzerFactory{
//   createSyntaxAnalyzer(): ISyntaxAnalyzer {
//     return new JsSyntaxAnalyzer();
//   }
//   createSecurityAnalyzer(): ISecurityAnalyzer {
//     return new JsSecurityAnalyzer();
//   }
//   createQualityAnalyzer(): IQualityAnalyzer {
//     return new JsQualityAnalyzer();
//   }
// }

// class AnalyzerFactorRegistry{
//   private static instance:AnalyzerFactorRegistry;
//   private factories=new Map<string,AbstractAnalyzerFactory>()

//   private constructor(){}

//   static getInstance(){
//     if(!this.instance){
//       this.instance=new AnalyzerFactorRegistry();
//     }
//     return this.instance;
//   }

//   registerFactory(language:string,factory:AbstractAnalyzerFactory){
//     this.factories.set(language,factory);
//   }

//   getFactory(language:string){
//     const factory=this.factories.get(language);
//     if(!factory){
//       throw new Error(`No factory registered for language ${language}`);
//     }
//     return factory
//   }
// }









export class AnalyzerFactory {
  private static analyzers = new Map<SupportedLanguage, BaseAnalyzer>();
  private static extensionMap = new Map<string, SupportedLanguage>();

  static {
    // 注册分析器
    const tsAnalyzer = new TypeScriptAnalyzer();
    const jsAnalyzer = new JavaScriptAnalyzer();
    
    this.registerAnalyzer('typescript', tsAnalyzer);
    this.registerAnalyzer('javascript', jsAnalyzer);
    
    // React语言类型映射到对应的分析器
    this.registerAnalyzer('typescriptreact', tsAnalyzer);
    this.registerAnalyzer('javascriptreact', jsAnalyzer);
  }

  // ==================== 核心工厂方法 ====================

  /**
   * 根据语言获取分析器
   */
  static getAnalyzer(language: SupportedLanguage): BaseAnalyzer {
    const analyzer = this.analyzers.get(language);
    if (!analyzer) {
      throw new Error(`Unsupported language: ${language}`);
    }
    return analyzer;
  }

  /**
   * 根据文件扩展名自动检测语言并获取分析器
   */
  static getAnalyzerByExtension(filename: string): BaseAnalyzer {
    const ext = this.getFileExtension(filename);
    const language = this.extensionMap.get(ext);
    
    if (!language) {
      throw new Error(`Unsupported file extension: ${ext}`);
    }
    
    return this.getAnalyzer(language);
  }

  // ==================== 注册和配置方法 ====================

  /**
   * 注册新的分析器
   */
  static registerAnalyzer(language: SupportedLanguage, analyzer: BaseAnalyzer): void {
    this.analyzers.set(language, analyzer);
    
    // 建立文件扩展名映射
    analyzer.getSupportedExtensions().forEach(ext => {
      this.extensionMap.set(ext, language);
    });
  }

  // ==================== 检测和查询方法 ====================

  /**
   * 根据代码内容自动检测语言
   */
  static detectLanguage(code: string, filename?: string): SupportedLanguage {
    // 优先根据文件名检测
    if (filename) {
      try {
        const ext = this.getFileExtension(filename);
        const language = this.extensionMap.get(ext);
        if (language) return language;
      } catch {
        // 继续使用内容检测
      }
    }

    // 检测是否包含JSX语法
    const hasJsx = this.hasJsxSyntax(code);
    
    // 根据代码内容特征检测
    if (this.hasTypeScriptFeatures(code)) {
      return hasJsx ? 'typescriptreact' : 'typescript';
    }
    
    return hasJsx ? 'javascriptreact' : 'javascript';
  }

  /**
   * 获取所有支持的语言
   */
  static getSupportedLanguages(): SupportedLanguage[] {
    return Array.from(this.analyzers.keys());
  }

  /**
   * 获取所有支持的文件扩展名
   */
  static getSupportedExtensions(): string[] {
    return Array.from(this.extensionMap.keys());
  }

  // ==================== 私有工具方法 ====================

  private static getFileExtension(filename: string): string {
    const lastDot = filename.lastIndexOf('.');
    return lastDot > 0 ? filename.substring(lastDot) : '';
  }

  private static hasTypeScriptFeatures(code: string): boolean {
    const tsFeatures = [
      /:\s*\w+/,  // 类型注解
      /interface\s+\w+/,  // 接口声明
      /type\s+\w+\s*=/,  // 类型别名
      /<\w+>/,  // 泛型
      /as\s+\w+/,  // 类型断言
    ];
    
    return tsFeatures.some(pattern => pattern.test(code));
  }

  private static hasJsxSyntax(code: string): boolean {
    const jsxPatterns = [
      /<[A-Z][a-zA-Z0-9]*[^>]*>/,  // 组件标签开始 <Component>
      /<[a-z]+[^>]*>/,             // HTML标签开始 <div>
      /<\/[A-Za-z][a-zA-Z0-9]*>/,  // 结束标签 </div>
      /className=/,                // React特有的className属性
      /onClick=/,                  // 事件处理器
      /return\s*\(/                // return ( 通常后跟JSX
    ];
    
    return jsxPatterns.some(pattern => pattern.test(code));
  }
}