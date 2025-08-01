import React from 'react';
import { Card, Table, Tag, Typography } from 'antd';
import { FunctionOutlined } from '@ant-design/icons';
import type { FunctionInfo } from '@/types/analysis';
import { getComplexityLevel } from './utils';

const { Text } = Typography;

interface FunctionTableProps {
  functions: FunctionInfo[];
}

const FunctionTable: React.FC<FunctionTableProps> = ({ functions }) => {
  const columns = [
    {
      title: '函数名',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => <Text code>{name}</Text>
    },
    {
      title: '行数范围',
      key: 'lines',
      render: (record: FunctionInfo) => `${record.startLine}-${record.endLine}`
    },
    {
      title: '参数数量',
      dataIndex: 'parameters',
      key: 'parameters'
    },
    {
      title: '圈复杂度',
      dataIndex: 'cyclomaticComplexity',
      key: 'cyclomaticComplexity',
      render: (complexity: number) => {
        const level = getComplexityLevel(complexity);
        return <Tag color={level.color}>{complexity} ({level.level})</Tag>;
      }
    },
    {
      title: '认知复杂度',
      dataIndex: 'cognitiveComplexity',
      key: 'cognitiveComplexity',
      render: (complexity: number) => {
        const level = getComplexityLevel(complexity);
        return <Tag color={level.color}>{complexity} ({level.level})</Tag>;
      }
    }
  ];

  return (
    <Card 
      title={<><FunctionOutlined /> 函数分析 ({functions.length})</>}
      style={{ marginBottom: '24px' }}
    >
      <Table
        columns={columns}
        dataSource={functions.map((func, index) => ({ ...func, key: index }))}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 800 }}
      />
    </Card>
  );
};

export default FunctionTable;