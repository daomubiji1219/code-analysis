import React from 'react';
import { Card, Tag, Typography } from 'antd';
import { WarningOutlined } from '@ant-design/icons';
import { DataTable, ThemeProvider } from '@daomu/flexi-ui';
import type { Column } from '@daomu/flexi-ui';
import { getSeverityColor } from './utils';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/index';

const { Text } = Typography;

interface CodeSmell {
  type: string;
  severity: string;
  line: number;
  message: string;
  suggestion: string;
  id?: string | number; // 添加 id 字段作为 rowKey
}

interface CodeSmellTableProps {
  codeSmells: CodeSmell[];
}

const CodeSmellTable: React.FC<CodeSmellTableProps> = ({ codeSmells }) => {
  if (codeSmells.length === 0) {
    return null;
  }

  const theme = useSelector((state: RootState) => state.ui.theme);

  // 为数据添加唯一 id
  const dataWithId = codeSmells.map((smell, index) => ({
    ...smell,
    id: smell.id || index
  }));

  const columns: Column<CodeSmell>[] = [
    {
      key: 'type',
      title: '类型',
      width: 120,
      sortable: true,
      filterable: true,
      render: (value: unknown) => <Tag>{String(value)}</Tag>
    },
    {
      key: 'severity',
      title: '严重程度',
      width: 120,
      sortable: true,
      filterable: true,
      render: (value: unknown) => (
        <Tag color={getSeverityColor(String(value))}>{String(value)}</Tag>
      )
    },
    {
      key: 'line',
      title: '行号',
      width: 80,
      sortable: true
    },
    {
      key: 'message',
      title: '描述',
      sortable: false,
      filterable: true
    },
    {
      key: 'suggestion',
      title: '建议',
      sortable: false,
      filterable: true,
      render: (value: unknown) => <Text type="secondary">{String(value)}</Text>
    }
  ];

  return (
    <Card 
      title={<><WarningOutlined /> 代码异味 ({codeSmells.length})</>}
      style={{ marginBottom: '24px' }}
    >
      <ThemeProvider mode={theme === 'Dark' ? 'dark' : 'light'}>
        <DataTable<CodeSmell & Record<string, unknown>>
          data={dataWithId}
          columns={columns}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true
          }}
          virtualScroll={codeSmells.length > 100}
        />
      </ThemeProvider>
    </Card>
  );
};

export default CodeSmellTable;