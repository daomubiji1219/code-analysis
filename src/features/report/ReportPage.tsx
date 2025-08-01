import React from 'react';
import { useSelector } from 'react-redux';
import { Alert, Empty, Progress, Typography } from 'antd';
import type { RootState } from '@/store/index';
import type { JSAnalysisResult, TSAnalysisResult } from '@/types/analysis';
import {
  ComplexityOverview,
  FunctionTable,
  CodeSmellTable,
  SecurityTable,
  ErrorDisplay,
  LanguageInfo
} from '@/components/AnalysisReport';

const { Title, Text } = Typography;

const ReportPage: React.FC = () => {
  const { analysisResult, isAnalyzing, error } = useSelector((state: RootState) => state.editor);

  // 如果正在分析
  if (isAnalyzing) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Progress type="circle" percent={75} status="active" />
        <div style={{ marginTop: '16px' }}>
          <Text>正在分析代码...</Text>
        </div>
      </div>
    );
  }

  // 如果有错误
  if (error) {
    return (
      <div style={{ padding: '24px' }}>
        <Alert
          message="分析失败"
          description={error}
          type="error"
          showIcon
        />
      </div>
    );
  }

  // 如果没有分析结果
  if (!analysisResult) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Empty
          description="暂无分析结果"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        >
          <Text type="secondary">请先在编辑器中输入代码并点击分析按钮</Text>
        </Empty>
      </div>
    );
  }

  // 处理分析结果数据
  const result = 'analysisResult' in analysisResult ? analysisResult.analysisResult : analysisResult;
  const isJSResult = (result: JSAnalysisResult | TSAnalysisResult): result is JSAnalysisResult => {
    return 'esVersion' in result;
  };

  const {
    cyclomaticComplexity,
    cognitiveComplexity,
    functions,
    maintainabilityIndex,
    errors,
    codeSmells,
    security
  } = result;

  return (
    <div style={{ padding: '24px', height: '100%', overflow: 'auto' }}>
      <Title level={2}>代码分析报告</Title>
      
      {/* 概览统计 */}
      <ComplexityOverview
        cyclomaticComplexity={cyclomaticComplexity}
        cognitiveComplexity={cognitiveComplexity}
        maintainabilityIndex={maintainabilityIndex}
        functionCount={functions.length}
      />

      {/* 语言特定信息 */}
      {isJSResult(result) && <LanguageInfo result={result} />}

      {/* 错误信息 */}
      <ErrorDisplay errors={errors} />

      {/* 函数分析 */}
      <FunctionTable functions={functions} />

      {/* 代码异味 */}
      <CodeSmellTable codeSmells={codeSmells} />

      {/* 安全问题 */}
      <SecurityTable security={security} />

      {/* 分析时间戳 */}
      {'timestamp' in analysisResult && (
        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <Text type="secondary">
            分析时间: {new Date(analysisResult.timestamp).toLocaleString()}
          </Text>
        </div>
      )}
    </div>
  );
};

export default ReportPage;