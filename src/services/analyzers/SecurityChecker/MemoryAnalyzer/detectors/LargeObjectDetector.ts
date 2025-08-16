import { BaseDetector } from './BaseDetector';

export class LargeObjectDetector extends BaseDetector {
  protected patterns = [
    {
      pattern: /new\s+Array\s*\(\s*\d{4,}\s*\)/g,
      type: 'large_array_creation',
      message: '创建大数组可能导致内存问题',
      suggestion: '考虑分批处理或使用流式处理',
      severity: 'medium' as const 
    },
    {
      pattern: /\.push\s*\([^)]*\).*for\s*\(/g,
      type: 'array_push_in_loop',
      message: '在循环中频繁push可能导致内存问题',
      suggestion: '预分配数组大小或使用其他数据结构',
      severity: 'medium' as const 
    },
    {
      pattern: /JSON\.parse\s*\([^)]*\).*length\s*>\s*\d{4,}/g,
      type: 'large_json_parse',
      message: '解析大JSON对象可能导致内存峰值',
      suggestion: '考虑流式解析或分块处理',
      severity: 'medium' as const
    }
  ];
  
  protected detectorType = 'large_object';
}
