import React from 'react';
import { Card, Row, Col, Statistic, Progress, Typography } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';

const { Paragraph } = Typography;

interface AIResultOverviewProps {
  score: number;
  summary: string;
}

const AIResultOverview: React.FC<AIResultOverviewProps> = ({ score, summary }) => {
  return (
    <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
      <Col xs={24} md={8}>
        <Card>
          <Statistic
            title="AI评分"
            value={score}
            suffix="/100"
            prefix={<CheckCircleOutlined />}
            valueStyle={{
              color: score >= 80 ? '#3f8600' : score >= 60 ? '#faad14' : '#cf1322'
            }}
          />
          <Progress
            percent={score}
            strokeColor={{
              '0%': score >= 80 ? '#87d068' : score >= 60 ? '#faad14' : '#ff4d4f',
              '100%': score >= 80 ? '#3f8600' : score >= 60 ? '#faad14' : '#cf1322'
            }}
            showInfo={false}
            size="small"
            style={{ marginTop: '8px' }}
          />
        </Card>
      </Col>
      <Col xs={24} md={16}>
        <Card title="AI分析摘要">
          <Paragraph>{summary}</Paragraph>
        </Card>
      </Col>
    </Row>
  );
};

export default AIResultOverview;