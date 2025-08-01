import React from 'react';
import { Card, Table, Tag, Typography } from 'antd';
import { WarningOutlined } from '@ant-design/icons';
import { getSeverityColor } from './utils';

const { Text } = Typography;

interface CodeSmell {
  type: string;
  severity: string;
  line: number;
  message: string;
  suggestion: string;
}

interface CodeSmellTableProps {
  codeSmells: CodeSmell[];
}

const CodeSmellTable: React.FC<CodeSmellTableProps> = ({ codeSmells }) => {
  if (codeSmells.length === 0) {
    return null;
  }

  const columns = [
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => <Tag>{type}</Tag>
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
      title: '行号',
      dataIndex: 'line',
      key: 'line'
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
      title={<><WarningOutlined /> 代码异味 ({codeSmells.length})</>}
      style={{ marginBottom: '24px' }}
    >
      <Table
        columns={columns}
        dataSource={codeSmells.map((smell, index) => ({ ...smell, key: index }))}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 800 }}
      />
    </Card>
  );
};

export default CodeSmellTable;