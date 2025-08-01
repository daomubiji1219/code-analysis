import React from 'react';
import { Card, Row, Col, Statistic } from 'antd';
import {
  ExclamationCircleOutlined,
  SecurityScanOutlined,
  ThunderboltOutlined
} from '@ant-design/icons';

interface AIStatisticsProps {
  stats: {
    total: number;
    critical: number;
    high: number;
    security: number;
    performance: number;
  };
}

const AIStatistics: React.FC<AIStatisticsProps> = ({ stats }) => {
  return (
    <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
      <Col xs={12} sm={6}>
        <Card>
          <Statistic
            title="总问题数"
            value={stats.total}
            prefix={<ExclamationCircleOutlined />}
          />
        </Card>
      </Col>
      <Col xs={12} sm={6}>
        <Card>
          <Statistic
            title="严重问题"
            value={stats.critical + stats.high}
            valueStyle={{ color: '#cf1322' }}
            prefix={<ExclamationCircleOutlined />}
          />
        </Card>
      </Col>
      <Col xs={12} sm={6}>
        <Card>
          <Statistic
            title="安全问题"
            value={stats.security}
            valueStyle={{ color: '#fa541c' }}
            prefix={<SecurityScanOutlined />}
          />
        </Card>
      </Col>
      <Col xs={12} sm={6}>
        <Card>
          <Statistic
            title="性能问题"
            value={stats.performance}
            valueStyle={{ color: '#1890ff' }}
            prefix={<ThunderboltOutlined />}
          />
        </Card>
      </Col>
    </Row>
  );
};

export default AIStatistics;