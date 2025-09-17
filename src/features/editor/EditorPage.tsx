// src/features/editor/EditorPage.tsx
import React, { useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Row, Col, Card, Select, Space, Divider, Tag } from 'antd';
import { Button as FlexiButton, ThemeProvider } from '@daomu/flexi-ui';
import { InfoCircleOutlined ,ThunderboltOutlined } from '@ant-design/icons';
import CodeEditor from '@/components/CodeEditor/index';
import { setCode, setLanguage, analyzeCode } from '@/store/slices/editorSlice';
import type { RootState, AppDispatch } from '@/store/index';
// import { CacheManager } from '@/components/Cache';
import './EditorPage.css';
import { FileUploader } from '@/components/CodeEditor/FileUploader';

/*
  代码编辑器页面
  1. 从Redux获取编辑器（子组件）状态（代码、语言）
  2. 处理代码变化回调
  3. 处理语言切换
  4. 处理分析按钮点击
*/

const EditorPage: React.FC = () => {
  // 1. 从Redux获取编辑器状态
  const { code, language, isAnalyzing, analysisResult} = useSelector((state: RootState) => state.editor);
  const dispatch = useDispatch<AppDispatch>();
  
  // const [showCacheManager, setShowCacheManager] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (analysisResult) {
      console.log('分析结果', analysisResult);
    }
  }, [analysisResult]);//开发用
  
  // 2. 处理代码变化回调
  const handleCodeChange = useCallback((newCode: string) => {
    dispatch(setCode(newCode));
  }, [dispatch]);
  
  // 处理文件上传
  const handleFileLoaded = useCallback((content: string, language: string) => {
    dispatch(setCode(content));
    dispatch(setLanguage(language));
  }, [dispatch]);
  
  // 3. 处理语言切换
  const handleLanguageChange = useCallback((newLanguage: string) => {
    dispatch(setLanguage(newLanguage));
  }, [dispatch]);
  
  // 4. 处理分析按钮点击
  const handleAnalyze = useCallback(async () => {
    if (!code.trim()) {
      return;
    }
    
    try {
      await dispatch(analyzeCode({
        code,
        language
      }));
      
      // 分析完成后跳转到报告页面
      navigate('/report');
    } catch (error) {
      console.error('分析失败:', error);
    }
  }, [dispatch, code, language, navigate]);
  
  return (
    <div className="editor-page">
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card 
            title="代码编辑器" 
            extra={
              <Space>
                <ThemeProvider defaultMode="light">
                  <FlexiButton 
                    size="sm"
                    // type="primary" 
                    onClick={handleAnalyze}
                    loading={isAnalyzing}
                    disabled={!code.trim()}
                    icon={<ThunderboltOutlined />}
                  >
                    {isAnalyzing ? '分析中...' : '开始分析'}
                  </FlexiButton>
                </ThemeProvider>
                {/* <Button 
                  type="primary" 
                  onClick={handleAnalyze}
                  loading={isAnalyzing}
                  disabled={!code.trim()}
                  icon={<ThunderboltOutlined />}
                >
                  {isAnalyzing ? '分析中...' : '开始分析'}
                </Button> */}
                
                {/* <Button 
                  icon={<DatabaseOutlined />}
                  onClick={() => setShowCacheManager(!showCacheManager)}
                >
                  {showCacheManager ? '隐藏缓存管理' : '显示缓存管理'}
                </Button> */}
              </Space>
            }
          >
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              {/* 语言选择和状态显示 */}
              <Row gutter={16} align="middle">
                <Col>
                  <Space>
                    <span>编程语言:</span>
                    <Select
                      value={language}
                      onChange={handleLanguageChange}
                      style={{ width: 150 }}
                      options={[
                        { value: 'typescript', label: 'TypeScript' },
                        { value: 'typescriptreact', label: 'TypeScript React' },
                        { value: 'javascript', label: 'JavaScript' },
                        { value: 'javascriptreact', label: 'JavaScript React' }
                      ]}
                    />
                  </Space>
                </Col>
                
                <Col flex="auto">
                  <Space>
                    {/* {cacheHit && (
                      <Tag color="green" icon={<DatabaseOutlined />}>
                        缓存命中
                      </Tag>
                    )} */}
                    
                    {analysisResult && (
                      <Tag color="blue" icon={<InfoCircleOutlined />}>
                        已分析
                      </Tag>
                    )}
                  </Space>
                </Col>
              </Row>
              
              <Divider style={{ margin: '12px 0' }} />
              
              {/* 文件上传器 */}
              <ThemeProvider defaultMode="light">
                <FileUploader onFileLoaded={handleFileLoaded} />
              </ThemeProvider>
              
              {/* 代码编辑器 */}
              <CodeEditor
                value={code}
                language={language}
                onChange={handleCodeChange}
                height="500px"
              />
            </Space>
          </Card>
        </Col>
        
        {/* 缓存管理器
        {showCacheManager && (
          <Col span={24}>
            <CacheManager />
          </Col>
        )} */}
      </Row>
    </div>
  );
};

export default EditorPage;



