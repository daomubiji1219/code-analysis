import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Card, Empty, Spin, Typography, Alert, Button, message } from 'antd';
import { RobotOutlined } from '@ant-design/icons';
import type { RootState } from '@/store/index';
import { aiService } from '@/services/AIService/aiService';
import type {
  AIAnalysisRequest,
  AIAnalysisResponse,
  AISuggestion
} from '@/services/AIService/aiService';
import {
  AIServiceStatus,
  AIAnalysisControl,
  AIResultOverview,
  AIStatistics,
  AISuggestionTable
} from '@/components/Charts';

const { Title, Text } = Typography;

interface AIAnalysisState {
  loading: boolean;
  result: AIAnalysisResponse | null;
  error: string | null;
  serviceHealth: { available: boolean; message: string } | null;
}

const AISuggestionsPage: React.FC = () => {
  const { code, language } = useSelector((state: RootState) => state.editor);
  const [analysisState, setAnalysisState] = useState<AIAnalysisState>({
    loading: false,
    result: null,
    error: null,
    serviceHealth: null
  });
  const [analysisType, setAnalysisType] = useState<'security' | 'quality' | 'performance' | 'all'>('all');

  // 检查AI服务健康状态
  useEffect(() => {
    checkServiceHealth();
  }, []);

  const checkServiceHealth = async () => {
    try {
      const health = await aiService.checkHealth();
      setAnalysisState(prev => ({ ...prev, serviceHealth: health }));
    } catch (error) {
      console.error('检查AI服务健康状态失败:', error);
      setAnalysisState(prev => ({
        ...prev,
        serviceHealth: {
          available: false,
          message: '无法连接到AI服务'
        }
      }));
    }
  };

  // 执行AI分析
  const handleAnalyze = async () => {
    if (!code.trim()) {
      message.warning('请先在编辑器中输入代码');
      return;
    }

    setAnalysisState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const request: AIAnalysisRequest = {
        code,
        language,
        analysisType
      };

      const result = await aiService.analyzeCode(request);
      
      if (result.success) {
        setAnalysisState(prev => ({ ...prev, result, loading: false }));
        message.success('AI分析完成');
      } else {
        setAnalysisState(prev => ({
          ...prev,
          error: result.error || 'AI分析失败',
          loading: false
        }));
        message.error(result.error || 'AI分析失败');
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : '未知错误';
      setAnalysisState(prev => ({ ...prev, error: errorMsg, loading: false }));
      message.error(`AI分析失败: ${errorMsg}`);
    }
  };

  // 统计数据
  const getStatistics = (suggestions: AISuggestion[]) => {
    const stats = {
      total: suggestions.length,
      critical: suggestions.filter(s => s.severity === 'critical').length,
      high: suggestions.filter(s => s.severity === 'high').length,
      medium: suggestions.filter(s => s.severity === 'medium').length,
      low: suggestions.filter(s => s.severity === 'low').length,
      security: suggestions.filter(s => s.type === 'security').length,
      quality: suggestions.filter(s => s.type === 'quality').length,
      performance: suggestions.filter(s => s.type === 'performance').length,
      style: suggestions.filter(s => s.type === 'style').length
    };
    return stats;
  };

  const { result, loading, error, serviceHealth } = analysisState;
  const suggestions = result?.data?.suggestions || [];
  const stats = getStatistics(suggestions);

  return (
    <div style={{ padding: '24px', height: '100%', overflow: 'auto' }}>
      <Title level={2}>
        <RobotOutlined /> AI 代码分析建议
      </Title>

      {/* 服务状态 */}
      <AIServiceStatus serviceHealth={serviceHealth} onRecheck={checkServiceHealth} />

      {/* 分析控制面板 */}
      <AIAnalysisControl
        analysisType={analysisType}
        onAnalysisTypeChange={setAnalysisType}
        onAnalyze={handleAnalyze}
        loading={loading}
        disabled={!code.trim() || !serviceHealth?.available}
      />

      {/* 加载状态 */}
      {loading && (
        <Card style={{ textAlign: 'center', marginBottom: '24px' }}>
          <Spin size="large" />
          <div style={{ marginTop: '16px' }}>
            <Text>AI正在分析您的代码，请稍候...</Text>
          </div>
        </Card>
      )}

      {/* 错误状态 */}
      {error && (
        <Alert
          message="AI分析失败"
          description={error}
          type="error"
          showIcon
          style={{ marginBottom: '24px' }}
          action={
            <Button size="small" onClick={handleAnalyze}>
              重试
            </Button>
          }
        />
      )}

      {/* 分析结果 */}
      {result?.data && (
        <>
          {/* 总体评分和摘要 */}
          <AIResultOverview score={result.data.score} summary={result.data.summary} />

          {/* 问题统计 */}
          <AIStatistics stats={stats} />

          {/* 详细建议列表 */}
          <AISuggestionTable suggestions={suggestions} />
        </>
      )}

      {/* 无分析结果时的空状态 */}
      {!result && !loading && !error && (
        <Card style={{ textAlign: 'center' }}>
          <Empty
            description="暂无AI分析结果"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Text type="secondary">请先在编辑器中输入代码，然后点击"开始AI分析"按钮</Text>
          </Empty>
        </Card>
      )}
    </div>
  );
};

export default AISuggestionsPage;