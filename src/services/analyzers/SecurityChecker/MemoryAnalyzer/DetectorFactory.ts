import type { MemoryIssueDetector } from '@/services/analyzers/SecurityChecker/types/analysis';
import { EventListenerDetector } from './detectors/EventListenerDetector';
import { TimerDetector } from './detectors/TimerDetector';
import { ConnectionDetector } from './detectors/ConnectionDetector';
import { DOMReferenceDetector } from './detectors/DOMReferenceDetector';
import { ClosureDetector } from './detectors/ClosureDetector';
import { LargeObjectDetector } from './detectors/LargeObjectDetector';
import { CacheDetector } from './detectors/CacheDetector';

export class DetectorFactory {
  private static detectors: { [key: string]: MemoryIssueDetector } = {};
  
  // 单例模式实现
  private static instance: DetectorFactory;
  
  private constructor() {
    this.initializeDetectors();
  }
  
  public static getInstance(): DetectorFactory {
    if (!DetectorFactory.instance) {
      DetectorFactory.instance = new DetectorFactory();
    }
    return DetectorFactory.instance;
  }
  
  private initializeDetectors(): void {
    this.registerDetector(new EventListenerDetector());
    this.registerDetector(new TimerDetector());
    this.registerDetector(new ConnectionDetector());
    this.registerDetector(new DOMReferenceDetector());
    this.registerDetector(new ClosureDetector());
    this.registerDetector(new LargeObjectDetector());
    this.registerDetector(new CacheDetector());
  }
  
  public registerDetector(detector: MemoryIssueDetector): void {
    DetectorFactory.detectors[detector.getType()] = detector;
  }
  
  public getDetector(type: string): MemoryIssueDetector | undefined {
    return DetectorFactory.detectors[type];
  }
  
  public getAllDetectors(): MemoryIssueDetector[] {
    return Object.values(DetectorFactory.detectors);
  }
}
