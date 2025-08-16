// XssDetectorFactory.ts
import type { XssIssueDetector } from '@/services/analyzers/SecurityChecker/types/analysis';
import { DangerousDOMOperationsDetector } from './detectors/DangerousDOMOperationsDetector';
import { UserInputHandlingDetector } from './detectors/UserInputHandlingDetector';

/**
 * XSS检测器工厂（单例模式），管理所有XSS检测器
 */
export class XssDetectorFactory {
  private static instance: XssDetectorFactory;
  private detectors: Map<string, XssIssueDetector>;
  
  private constructor() {
    this.detectors = new Map();
    this.registerDetectors();
  }
  
  /**
   * 获取工厂单例
   */
  static getInstance(): XssDetectorFactory {
    if (!XssDetectorFactory.instance) {
      XssDetectorFactory.instance = new XssDetectorFactory();
    }
    return XssDetectorFactory.instance;
  }
  
  /**
   * 注册默认检测器
   */
  private registerDetectors() {
    this.detectors.set('dangerous_dom_operations', new DangerousDOMOperationsDetector());
    this.detectors.set('user_input_handling', new UserInputHandlingDetector());
  }
  
  /**
   * 获取指定类型的检测器
   * @param type 检测器类型
   */
  getDetector(type: string): XssIssueDetector | undefined {
    return this.detectors.get(type);
  }
  
  /**
   * 获取所有检测器
   */
  getAllDetectors(): XssIssueDetector[] {
    return Array.from(this.detectors.values());
  }
  
  /**
   * 注册新检测器（支持动态扩展）
   * @param detector 新检测器实例
   */
  registerDetector(detector: XssIssueDetector) {
    this.detectors.set(detector.type, detector);
  }
}