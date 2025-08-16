// src/components/Cache/CacheManager.tsx
import React, { useState, useEffect } from 'react';
import { Card, Button, Space, Statistic, Row, Col, message, Popconfirm, InputNumber } from 'antd';
import { DeleteOutlined, ReloadOutlined, SettingOutlined } from '@ant-design/icons';
import { cacheService } from '@/services/cacheService';

interface CacheStats {
  size: number;
  maxSize: number;
  maxAge: number;
  oldestTimestamp: number | null;
  newestTimestamp: number | null;
}

const CacheManager: React.FC = () => {
  const [stats, setStats] = useState<CacheStats>({
    size: 0,
    maxSize: 100,
    maxAge: 24 * 60 * 60 * 1000,
    oldestTimestamp: null,
    newestTimestamp: null
  });
  const [showSettings, setShowSettings] = useState(false);
  const [maxSize, setMaxSize] = useState(100);
  const [maxAgeHours, setMaxAgeHours] = useState(24);

  // 加载缓存统计信息
  const loadStats = () => {
    const currentStats = cacheService.getStats();
    setStats(currentStats);
    setMaxSize(currentStats.maxSize);
    setMaxAgeHours(Math.round(currentStats.maxAge / (60 * 60 * 1000)));
  };

  useEffect(() => {
    loadStats();
  }, []);

  // 清除所有缓存
  const handleClearAll = () => {
    cacheService.clear();
    loadStats();
    message.success('所有缓存已清除');
  };

  // 清除过期缓存
  const handleClearExpired = () => {
    cacheService.clearExpired();
    loadStats();
    message.success('过期缓存已清除');
  };

  // 更新缓存配置
  const handleUpdateConfig = () => {
    cacheService.updateConfig({
      maxSize,
      maxAge: maxAgeHours * 60 * 60 * 1000
    });
    loadStats();
    setShowSettings(false);
    message.success('缓存配置已更新');
  };

  // 格式化时间
  const formatTime = (timestamp: number | null) => {
    if (!timestamp) return '无';
    return new Date(timestamp).toLocaleString('zh-CN');
  };

  // 计算缓存使用率
  const usagePercentage = Math.round((stats.size / stats.maxSize) * 100);

  // 计算最旧缓存的年龄
  const getOldestCacheAge = () => {
    if (!stats.oldestTimestamp) return '无';
    const ageMs = Date.now() - stats.oldestTimestamp;
    const ageHours = Math.round(ageMs / (60 * 60 * 1000));
    if (ageHours < 1) return '不到1小时';
    if (ageHours < 24) return `${ageHours}小时`;
    return `${Math.round(ageHours / 24)}天`;
  };

  return (
    <Card 
      title="缓存管理" 
      extra={
        <Space>
          <Button 
            icon={<SettingOutlined />} 
            onClick={() => setShowSettings(!showSettings)}
            type={showSettings ? 'primary' : 'default'}
          >
            设置
          </Button>
          <Button icon={<ReloadOutlined />} onClick={loadStats}>
            刷新
          </Button>
        </Space>
      }
    >
      {/* 缓存统计 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Statistic 
            title="缓存条目" 
            value={stats.size} 
            suffix={`/ ${stats.maxSize}`}
          />
        </Col>
        <Col span={6}>
          <Statistic 
            title="使用率" 
            value={usagePercentage} 
            suffix="%"
            valueStyle={{ color: usagePercentage > 80 ? '#cf1322' : '#3f8600' }}
          />
        </Col>
        <Col span={6}>
          <Statistic 
            title="最大存活时间" 
            value={Math.round(stats.maxAge / (60 * 60 * 1000))} 
            suffix="小时"
          />
        </Col>
        <Col span={6}>
          <Statistic 
            title="最旧缓存" 
            value={getOldestCacheAge()}
          />
        </Col>
      </Row>

      {/* 时间信息 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <div>
            <strong>最早缓存时间：</strong>
            <span style={{ marginLeft: 8 }}>{formatTime(stats.oldestTimestamp)}</span>
          </div>
        </Col>
        <Col span={12}>
          <div>
            <strong>最新缓存时间：</strong>
            <span style={{ marginLeft: 8 }}>{formatTime(stats.newestTimestamp)}</span>
          </div>
        </Col>
      </Row>

      {/* 缓存设置 */}
      {showSettings && (
        <Card size="small" title="缓存设置" style={{ marginBottom: 16 }}>
          <Row gutter={[16, 16]}>
            <Col span={12}>
              <div style={{ marginBottom: 8 }}>
                <strong>最大缓存条目数：</strong>
              </div>
              <InputNumber
                min={10}
                max={1000}
                value={maxSize}
                onChange={(value) => setMaxSize(value || 100)}
                style={{ width: '100%' }}
              />
            </Col>
            <Col span={12}>
              <div style={{ marginBottom: 8 }}>
                <strong>缓存过期时间（小时）：</strong>
              </div>
              <InputNumber
                min={1}
                max={168} // 7天
                value={maxAgeHours}
                onChange={(value) => setMaxAgeHours(value || 24)}
                style={{ width: '100%' }}
              />
            </Col>
          </Row>
          <div style={{ marginTop: 16, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setShowSettings(false)}>
                取消
              </Button>
              <Button type="primary" onClick={handleUpdateConfig}>
                保存设置
              </Button>
            </Space>
          </div>
        </Card>
      )}

      {/* 操作按钮 */}
      <Space>
        <Button 
          type="default" 
          icon={<DeleteOutlined />} 
          onClick={handleClearExpired}
          disabled={stats.size === 0}
        >
          清除过期缓存
        </Button>
        <Popconfirm
          title="确定要清除所有缓存吗？"
          description="此操作将删除所有已缓存的分析结果，无法恢复。"
          onConfirm={handleClearAll}
          okText="确定"
          cancelText="取消"
        >
          <Button 
            type="primary" 
            danger 
            icon={<DeleteOutlined />}
            disabled={stats.size === 0}
          >
            清除所有缓存
          </Button>
        </Popconfirm>
      </Space>

      {/* 缓存状态提示 */}
      {stats.size === 0 && (
        <div style={{ 
          marginTop: 16, 
          padding: 16, 
          backgroundColor: '#f5f5f5', 
          borderRadius: 6,
          textAlign: 'center',
          color: '#666'
        }}>
          暂无缓存数据。开始分析代码后，结果将自动缓存以提高后续分析速度。
        </div>
      )}

      {usagePercentage > 90 && (
        <div style={{ 
          marginTop: 16, 
          padding: 12, 
          backgroundColor: '#fff2e8', 
          border: '1px solid #ffbb96',
          borderRadius: 6,
          color: '#d4380d'
        }}>
          ⚠️ 缓存使用率较高，建议清理过期缓存或增加最大缓存条目数。
        </div>
      )}
    </Card>
  );
};

export default CacheManager;