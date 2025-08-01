// 复杂度等级计算工具函数
export const getComplexityLevel = (complexity: number) => {
  if (complexity <= 5) return { level: '低', color: 'green' };
  if (complexity <= 10) return { level: '中', color: 'orange' };
  return { level: '高', color: 'red' };
};

// 严重程度颜色映射
export const getSeverityColor = (severity: string) => {
  const colorMap: Record<string, string> = {
    critical: 'red',
    high: 'volcano',
    medium: 'orange',
    low: 'blue',
    error: 'red',
    warning: 'orange',
    info: 'blue'
  };
  return colorMap[severity] || 'default';
};