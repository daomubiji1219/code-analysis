import React from 'react';
import { Card, Alert } from 'antd';
import { BugOutlined } from '@ant-design/icons';

interface ErrorDisplayProps {
  errors: string[];
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ errors }) => {
  if (errors.length === 0) {
    return null;
  }

  return (
    <Card 
      title={<><BugOutlined /> 语法错误 ({errors.length})</>} 
      style={{ marginBottom: '24px' }}
    >
      {errors.map((error, index) => (
        <Alert
          key={index}
          message={error}
          type="error"
          style={{ marginBottom: index < errors.length - 1 ? '8px' : 0 }}
        />
      ))}
    </Card>
  );
};

export default ErrorDisplay;