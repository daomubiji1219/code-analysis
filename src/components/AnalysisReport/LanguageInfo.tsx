import React from 'react';
import { Card, Row, Col, Tag, Typography } from 'antd';
import type { JSAnalysisResult } from '@/types/analysis';

const { Text } = Typography;

interface LanguageInfoProps {
  result: JSAnalysisResult;
}

const LanguageInfo: React.FC<LanguageInfoProps> = ({ result }) => {
  return (
    <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
      <Col xs={24} sm={12}>
        <Card title="JavaScript 信息" size="small">
          <Text>ES版本: <Tag>{result.esVersion}</Tag></Text>
          <br />
          <Text>模块类型: <Tag>{result.moduleType}</Tag></Text>
        </Card>
      </Col>
    </Row>
  );
};

export default LanguageInfo;