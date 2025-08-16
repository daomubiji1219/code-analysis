// XssAnalyzer.ts
import type { SecurityIssue } from '@/services/analyzers/SecurityChecker/types/analysis';
import { XssDetectorFactory } from '@/services/analyzers/SecurityChecker/XSSAnalyzer/XssDetectFactory';

/**
 * XSS分析器，协调所有检测器执行检测
 */
export class XssAnalyzer {
  private detectorFactory: XssDetectorFactory;
  
  constructor() {
    this.detectorFactory = XssDetectorFactory.getInstance();
  }
  
  /**
   * 执行完整的XSS检测
   * @param code 待检测代码
   * @returns 所有XSS相关安全问题
   */
  analyze(code: string): SecurityIssue[] {
    const detectors = this.detectorFactory.getAllDetectors();
    return detectors.flatMap(detector => detector.detect(code));
  }
  
  /**
   * 执行特定类型的XSS检测
   * @param code 待检测代码
   * @param type 检测类型（如'dangerous_dom_operations'）
   * @returns 特定类型的安全问题
   */
  analyzeByType(code: string, type: string): SecurityIssue[] {
    const detector = this.detectorFactory.getDetector(type);
    return detector ? detector.detect(code) : [];
  }
}