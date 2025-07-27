// src/features/editor/EditorPage.tsx
import React, { useCallback, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Row, Col, Card, Button, Select } from 'antd';
import CodeEditor from '@/components/CodeEditor/index';
import { setCode, setLanguage,analyzeCode } from '@/store/slices/editorSlice';
import type { RootState, AppDispatch } from '@/store/index';
// import { analyzeCode } from '@/features/analysis/index';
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
  const { code, language, isAnalyzing,analysisResult } = useSelector((state: RootState) => state.editor);
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (analysisResult) {
      console.log('分析结果', analysisResult);
    }
  }, [analysisResult]);

  // 2. 处理代码变化回调
  const handleCodeChange = (newCode: string) => {
    dispatch(setCode(newCode)); // 更新Redux中的代码状态
  };

  // 3. 处理语言切换
  const handleLanguageChange = (newLanguage: string) => {
    dispatch(setLanguage(newLanguage)); // 更新Redux中的语言状态
  };

  // 4. 处理分析按钮点击
  // 触发代码分析
  const handleAnalyze = useCallback(() => {
    dispatch(analyzeCode({ code, language: language }));
  }, [dispatch, code, language]);

  // 5. 处理文件上传
  const handleFileLoaded = (content: string, language: string) => {
    dispatch(setCode(content)); // 更新Redux中的代码状态
    dispatch(setLanguage(language)); // 更新Redux中的语言状态
  };

  // 语言选项配置
  const languageOptions = [
    { value: 'typescript', label: 'TypeScript' },
    { value: 'javascript', label: 'JavaScript' },
    { value: 'python', label: 'Python' }
  ];

  return (
    <Row gutter={[16, 16]} className="editor-page-container">
      <Col span={24}>
        <Card title="代码编辑器">
          <div className="editor-toolbar">
            <div className="language-selector">
              <span>编程语言:</span>
              <Select
                value={language}
                onChange={handleLanguageChange}
                options={languageOptions}
                className="language-select"
                placeholder="选择语言"
              />
            </div>
            <Button 
              type="primary" 
              onClick={handleAnalyze}
              disabled={!code||isAnalyzing}
              icon={<div className="analysis-icon" />}
            >
              {isAnalyzing ? '正在分析...' : '分析代码'}
            </Button>
          </div>

          <FileUploader onFileLoaded={handleFileLoaded} />
          
          {/* 引入子组件并传参 */}
          <CodeEditor 
            value={code}
            language={language}
            onChange={handleCodeChange}
          />
        </Card>
      </Col>
    </Row>
  );
};

export default EditorPage;



