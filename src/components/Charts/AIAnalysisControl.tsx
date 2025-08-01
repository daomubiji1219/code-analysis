import React from 'react';
import { Card, Button, Select, Space, Typography } from 'antd';
import { RobotOutlined } from '@ant-design/icons';

const { Text } = Typography;
const { Option } = Select;

interface AIAnalysisControlProps {
  analysisType: 'security' | 'quality' | 'performance' | 'all';
  onAnalysisTypeChange: (type: 'security' | 'quality' | 'performance' | 'all') => void;
  onAnalyze: () => void;
  loading: boolean;
  disabled: boolean;
}

const AIAnalysisControl: React.FC<AIAnalysisControlProps> = ({
  analysisType,
  onAnalysisTypeChange,
  onAnalyze,
  loading,
  disabled
}) => {
  return (
    <Card style={{ marginBottom: '24px' }}>
      <Space size="large" wrap>
        <div>
          <Text strong>分析类型：</Text>
          <Select
            value={analysisType}
            onChange={onAnalysisTypeChange}
            style={{ width: 150, marginLeft: '8px' }}
          >
            <Option value="all">全面分析</Option>
            <Option value="security">安全检查</Option>
            <Option value="quality">质量分析</Option>
            <Option value="performance">性能分析</Option>
          </Select>
        </div>
        <Button
          type="primary"
          icon={<RobotOutlined />}
          onClick={onAnalyze}
          loading={loading}
          disabled={disabled}
        >
          {loading ? '分析中...' : '开始AI分析'}
        </Button>
      </Space>
    </Card>
  );
};

export default AIAnalysisControl;