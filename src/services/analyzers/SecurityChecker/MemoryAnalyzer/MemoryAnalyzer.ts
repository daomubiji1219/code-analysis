import type { SecurityIssue } from '@/services/analyzers/SecurityChecker/types/analysis';
import { DetectorFactory } from './DetectorFactory';

export class MemoryAnalyzer {
  private detectorFactory: DetectorFactory;
  
  constructor() {
    this.detectorFactory = DetectorFactory.getInstance();
  }
  
  /**
   * 执行完整的内存泄漏检测
   * @param code 代码字符串
   * @returns 所有内存相关的安全问题
   */
  analyze(code: string): SecurityIssue[] {
    const detectors = this.detectorFactory.getAllDetectors();
    let issues: SecurityIssue[] = [];
    
    detectors.forEach(detector => {
      issues = [...issues, ...detector.detect(code)];
    });
    
    return issues;
  }
  
  /**
   * 执行特定类型的内存泄漏检测
   * @param code 代码字符串
   * @param type 检测类型
   * @returns 特定类型的安全问题
   */
  analyzeByType(code: string, type: string): SecurityIssue[] {
    const detector = this.detectorFactory.getDetector(type);
    if (detector) {
      return detector.detect(code);
    }
    return [];
  }
}
