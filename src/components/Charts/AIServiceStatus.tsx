import React from 'react';
import { Alert, Button } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';

interface AIServiceStatusProps {
  serviceHealth: { available: boolean; message: string } | null;
  onRecheck: () => void;
}

const AIServiceStatus: React.FC<AIServiceStatusProps> = ({ serviceHealth, onRecheck }) => {
  if (!serviceHealth) {
    return null;
  }

  return (
    <Alert
      message={serviceHealth.message}
      type={serviceHealth.available ? 'success' : 'error'}
      showIcon
      style={{ marginBottom: '16px' }}
      action={
        <Button size="small" onClick={onRecheck}>
          <ReloadOutlined /> 重新检查
        </Button>
      }
    />
  );
};

export default AIServiceStatus;