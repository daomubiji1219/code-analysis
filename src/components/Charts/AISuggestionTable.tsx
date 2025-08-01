import React from 'react';
import { Card, Table, Tag, Empty, Typography, Tooltip } from 'antd';
import {
  SecurityScanOutlined,
  BugOutlined,
  ThunderboltOutlined,
  HighlightOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import type { AISuggestion } from '@/services/AIService/aiService';

const { Text } = Typography;

interface AISuggestionTableProps {
  suggestions: AISuggestion[];
}

const AISuggestionTable: React.FC<AISuggestionTableProps> = ({ suggestions }) => {
  // 获取建议类型图标
  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'security':
        return <SecurityScanOutlined />;
      case 'quality':
        return <BugOutlined />;
      case 'performance':
        return <ThunderboltOutlined />;
      case 'style':
        return <HighlightOutlined />;
      default:
        return <ExclamationCircleOutlined />;
    }
  };

  // 获取严重程度颜色
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'red';
      case 'high':
        return 'volcano';
      case 'medium':
        return 'orange';
      case 'low':
        return 'blue';
      default:
        return 'default';
    }
  };

  const columns = [
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type: string) => (
        <Tag icon={getSuggestionIcon(type)} color={type === 'security' ? 'red' : type === 'performance' ? 'green' : 'blue'}>
          {type}
        </Tag>
      )
    },
    {
      title: '严重程度',
      dataIndex: 'severity',
      key: 'severity',
      width: 100,
      render: (severity: string) => (
        <Tag color={getSeverityColor(severity)}>{severity}</Tag>
      )
    },
    {
      title: '行号',
      dataIndex: 'line',
      key: 'line',
      width: 80,
      render: (line?: number) => line ? `L${line}` : '-'
    },
    {
      title: '问题描述',
      dataIndex: 'message',
      key: 'message',
      ellipsis: true
    },
    {
      title: '修复建议',
      dataIndex: 'suggestion',
      key: 'suggestion',
      ellipsis: true,
      render: (suggestion: string) => (
        <Text type="secondary">{suggestion}</Text>
      )
    },
    {
      title: '代码示例',
      dataIndex: 'code',
      key: 'code',
      width: 200,
      ellipsis: true,
      render: (code?: string) => code ? (
        <Tooltip title={code}>
          <Text code style={{ fontSize: '12px' }}>
            {code.length > 50 ? `${code.substring(0, 50)}...` : code}
          </Text>
        </Tooltip>
      ) : '-'
    }
  ];

  return (
    <Card title={`AI建议详情 (${suggestions.length}条)`}>
      {suggestions.length > 0 ? (
        <Table
          columns={columns}
          dataSource={suggestions.map((suggestion, index) => ({
            ...suggestion,
            key: index
          }))}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条建议`
          }}
          scroll={{ x: 1000 }}
        />
      ) : (
        <Empty
          description="未发现问题"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        >
          <Text type="secondary">恭喜！AI分析未发现明显问题</Text>
        </Empty>
      )}
    </Card>
  );
};

export default AISuggestionTable;