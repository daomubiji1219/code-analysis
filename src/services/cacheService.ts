// src/services/cacheService.ts
import type { TSAnalysisResult, JSAnalysisResult, SupportedLanguage } from '@/types/analysis';

// 缓存项接口
interface CacheItem {
  result: TSAnalysisResult | JSAnalysisResult;
  timestamp: number;
  language: SupportedLanguage;
  codeHash: string;
}

// 缓存配置
interface CacheConfig {
  maxSize: number; // 最大缓存条目数
  maxAge: number; // 缓存过期时间（毫秒）
  storageKey: string; // localStorage存储键
}

/**
 * 代码分析结果缓存服务
 * 提供基于代码内容哈希的缓存机制
 */
export class CacheService {
  private cache: Map<string, CacheItem> = new Map();
  private config: CacheConfig;

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = {
      maxSize: 100, // 默认最多缓存100个结果
      maxAge: 24 * 60 * 60 * 1000, // 默认24小时过期
      storageKey: 'ai-code-reviewer-cache',
      ...config
    };
    
    this.loadFromStorage();
  }

  /**
   * 生成代码内容的哈希值
   * @param code 代码内容
   * @param language 编程语言
   * @returns 哈希字符串
   */
  private generateHash(code: string, language: SupportedLanguage): string {
    // 简单的哈希算法，结合代码内容和语言
    const content = `${code.trim()}|${language}`;
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // 转换为32位整数
    }
    return Math.abs(hash).toString(36);
  }

  /**
   * 检查缓存项是否过期
   * @param item 缓存项
   * @returns 是否过期
   */
  private isExpired(item: CacheItem): boolean {
    return Date.now() - item.timestamp > this.config.maxAge;
  }

  /**
   * 清理过期的缓存项
   */
  private cleanExpired(): void {
    const now = Date.now();
    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp > this.config.maxAge) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * 确保缓存大小不超过限制
   */
  private ensureMaxSize(): void {
    if (this.cache.size <= this.config.maxSize) {
      return;
    }

    // 按时间戳排序，删除最旧的项
    const entries = Array.from(this.cache.entries())
      .sort(([, a], [, b]) => a.timestamp - b.timestamp);
    
    const toDelete = entries.slice(0, this.cache.size - this.config.maxSize);
    toDelete.forEach(([key]) => this.cache.delete(key));
  }

  /**
   * 从localStorage加载缓存
   */
  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(this.config.storageKey);
      if (stored) {
        const data = JSON.parse(stored);
        this.cache = new Map(data);
        this.cleanExpired();
      }
    } catch (error) {
      console.warn('Failed to load cache from storage:', error);
      this.cache.clear();
    }
  }

  /**
   * 保存缓存到localStorage
   */
  private saveToStorage(): void {
    try {
      const data = Array.from(this.cache.entries());
      localStorage.setItem(this.config.storageKey, JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to save cache to storage:', error);
    }
  }

  /**
   * 获取缓存的分析结果
   * @param code 代码内容
   * @param language 编程语言
   * @returns 缓存的分析结果或null
   */
  get(
    code: string, 
    language: SupportedLanguage
  ): TSAnalysisResult | JSAnalysisResult | null {
    const hash = this.generateHash(code, language);
    const item = this.cache.get(hash);
    
    if (!item) {
      return null;
    }
    
    if (this.isExpired(item)) {
      this.cache.delete(hash);
      this.saveToStorage();
      return null;
    }
    
    // 更新访问时间
    item.timestamp = Date.now();
    this.saveToStorage();
    
    return item.result;
  }

  /**
   * 设置缓存的分析结果
   * @param code 代码内容
   * @param language 编程语言
   * @param result 分析结果
   */
  set(
    code: string, 
    language: SupportedLanguage, 
    result: TSAnalysisResult | JSAnalysisResult
  ): void {
    const hash = this.generateHash(code, language);
    
    const item: CacheItem = {
      result,
      timestamp: Date.now(),
      language,
      codeHash: hash
    };
    
    this.cache.set(hash, item);
    this.ensureMaxSize();
    this.saveToStorage();
  }

  /**
   * 检查是否存在缓存
   * @param code 代码内容
   * @param language 编程语言
   * @returns 是否存在有效缓存
   */
  has(
    code: string, 
    language: SupportedLanguage
  ): boolean {
    const hash = this.generateHash(code, language);
    const item = this.cache.get(hash);
    return item !== undefined && !this.isExpired(item);
  }

  /**
   * 清除所有缓存
   */
  clear(): void {
    this.cache.clear();
    localStorage.removeItem(this.config.storageKey);
  }

  /**
   * 清除过期缓存
   */
  clearExpired(): void {
    this.cleanExpired();
    this.saveToStorage();
  }

  /**
   * 获取缓存统计信息
   * @returns 缓存统计
   */
  getStats(): {
    size: number;
    maxSize: number;
    maxAge: number;
    oldestTimestamp: number | null;
    newestTimestamp: number | null;
  } {
    const timestamps = Array.from(this.cache.values()).map(item => item.timestamp);
    
    return {
      size: this.cache.size,
      maxSize: this.config.maxSize,
      maxAge: this.config.maxAge,
      oldestTimestamp: timestamps.length > 0 ? Math.min(...timestamps) : null,
      newestTimestamp: timestamps.length > 0 ? Math.max(...timestamps) : null
    };
  }

  /**
   * 更新缓存配置
   * @param newConfig 新的配置
   */
  updateConfig(newConfig: Partial<CacheConfig>): void {
    this.config = { ...this.config, ...newConfig };
    this.ensureMaxSize();
    this.cleanExpired();
    this.saveToStorage();
  }
}

// 创建默认的缓存服务实例
export const cacheService = new CacheService();