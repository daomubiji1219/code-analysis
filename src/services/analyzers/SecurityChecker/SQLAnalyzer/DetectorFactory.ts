// SQLDetectorFactory.ts
import type { SQLIssueDetector } from '@/services/analyzers/SecurityChecker/types/analysis';
import { SQLInjectionDetector } from './detectors/SQLInjectionDetector';
import { UnsafeDBOperationsDetector } from './detectors/UnsafeDBOperationsDetector';
import { InputValidationDetector } from './detectors/InputValidationDetector';

/**
 * SQL检测器工厂（单例模式），管理所有SQL注入检测器
 */
export class SQLDetectorFactory {
  private static instance: SQLDetectorFactory;
  private detectors: Map<string, SQLIssueDetector>;
  
  private constructor() {
    this.detectors = new Map();
    this.registerDetectors();
  }
  
  /**
   * 获取工厂单例
   */
  static getInstance(): SQLDetectorFactory {
    if (!SQLDetectorFactory.instance) {
      SQLDetectorFactory.instance = new SQLDetectorFactory();
    }
    return SQLDetectorFactory.instance;
  }
  
  /**
   * 注册所有检测器
   */
  private registerDetectors() {
    this.detectors.set('sql_injection', new SQLInjectionDetector());
    this.detectors.set('unsafe_db_operations', new UnsafeDBOperationsDetector());
    this.detectors.set('input_validation', new InputValidationDetector());
  }
  
  /**
   * 获取指定类型的检测器
   * @param type 检测器类型
   */
  getDetector(type: string): SQLIssueDetector | undefined {
    return this.detectors.get(type);
  }
  
  /**
   * 获取所有检测器
   */
  getAllDetectors(): SQLIssueDetector[] {
    return Array.from(this.detectors.values());
  }
  
  /**
   * 注册新检测器（支持动态扩展）
   * @param detector 新检测器实例
   */
  registerDetector(detector: SQLIssueDetector) {
    this.detectors.set(detector.type, detector);
  }
}