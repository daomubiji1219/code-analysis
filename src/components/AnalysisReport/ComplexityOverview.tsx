import React from 'react';
import { Card, Row, Col, Statistic, Tag } from 'antd';
import { FunctionOutlined } from '@ant-design/icons';

interface ComplexityOverviewProps {
  cyclomaticComplexity: number;
  cognitiveComplexity: number;
  maintainabilityIndex: number;
  functionCount: number;
}

const ComplexityOverview: React.FC<ComplexityOverviewProps> = ({
  cyclomaticComplexity,
  cognitiveComplexity,
  maintainabilityIndex,
  functionCount
}) => {
  // 复杂度等级
  const getComplexityLevel = (complexity: number) => {
    if (complexity <= 5) return { level: '低', color: 'green' };
    if (complexity <= 10) return { level: '中', color: 'orange' };
    return { level: '高', color: 'red' };
  };

  const cyclomaticLevel = getComplexityLevel(cyclomaticComplexity);
  const cognitiveLevel = getComplexityLevel(cognitiveComplexity);

  return (
    <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
      <Col xs={24} sm={12} md={6}>
        <Card>
          <Statistic
            title="圈复杂度"
            value={cyclomaticComplexity}
            suffix={<Tag color={cyclomaticLevel.color}>{cyclomaticLevel.level}</Tag>}
            prefix={<FunctionOutlined />}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} md={6}>
        <Card>
          <Statistic
            title="认知复杂度"
            value={cognitiveComplexity}
            suffix={<Tag color={cognitiveLevel.color}>{cognitiveLevel.level}</Tag>}
            prefix={<FunctionOutlined />}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} md={6}>
        <Card>
          <Statistic
            title="可维护性指数"
            value={maintainabilityIndex}
            precision={1}
            suffix="/100"
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} md={6}>
        <Card>
          <Statistic
            title="函数数量"
            value={functionCount}
            prefix={<FunctionOutlined />}
          />
        </Card>
      </Col>
    </Row>
  );
};

export default ComplexityOverview;
// 由于 getComplexityLevel 已经在组件内部定义，不需要从外部导出
