import React from 'react';
import { Card, Table, Tag, Typography } from 'antd';
import { SecurityScanOutlined } from '@ant-design/icons';
import { getSeverityColor } from './utils';

const { Text } = Typography;

interface SecurityIssue {
  type: string;
  severity: string;
  message: string;
  suggestion: string;
}

interface SecurityTableProps {
  security: SecurityIssue[];
}

const SecurityTable: React.FC<SecurityTableProps> = ({ security }) => {
  if (security.length === 0) {
    return null;
  }

  const columns = [
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => <Tag icon={<SecurityScanOutlined />}>{type}</Tag>
    },
    {
      title: '严重程度',
      dataIndex: 'severity',
      key: 'severity',
      render: (severity: string) => (
        <Tag color={getSeverityColor(severity)}>{severity}</Tag>
      )
    },
    {
      title: '描述',
      dataIndex: 'message',
      key: 'message'
    },
    {
      title: '建议',
      dataIndex: 'suggestion',
      key: 'suggestion',
      render: (suggestion: string) => <Text type="secondary">{suggestion}</Text>
    }
  ];

  return (
    <Card 
      title={<><SecurityScanOutlined /> 安全问题 ({security.length})</>}
      style={{ marginBottom: '24px' }}
    >
      <Table
        columns={columns}
        dataSource={security.map((issue, index) => ({ ...issue, key: index }))}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 800 }}
      />
    </Card>
  );
};

export default SecurityTable;