// src/features/editor/EditorPage.tsx
import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Row, Col, Card, Button } from 'antd';
import CodeEditor from '@/components/CodeEditor/index';
import { setCode, setLanguage } from '@/store/slices/editorSlice'; // 假设存在editorSlice管理编辑器状态
import type { RootState ,AppDispatch} from '@/store/index'; // Redux根状态类型
import { analyzeCode } from '@/features/analysis/index'; // 代码分析动作（后续阶段实现）

const EditorPage: React.FC = () => {
  // 1. 从Redux获取编辑器状态
  const { code, language } = useSelector((state: RootState) => state.editor);
  const dispatch = useDispatch<AppDispatch>();

  // 2. 处理代码变化回调
  const handleCodeChange = (newCode: string) => {
    dispatch(setCode(newCode)); // 更新Redux中的代码状态
  };

  // 3. 处理语言切换
  const handleLanguageChange = (newLanguage: string) => {
    dispatch(setLanguage(newLanguage)); // 更新Redux中的语言状态
  };

  // 4. 处理分析按钮点击
  const handleAnalyze = () => {
    if (code.trim()) {
      dispatch(analyzeCode({ code, language })); // 触发代码分析流程
    }
  };

  return (
    <Row gutter={[16, 16]} style={{ padding: '16px' }}>
      <Col span={24}>
        <Card title="代码编辑器">
          {/* 语言选择栏 */}
          <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <Button 
                type={language === 'typescript' ? 'primary' : 'default'} 
                onClick={() => handleLanguageChange('typescript')}
                style={{ marginRight: '8px' }}
              >
                TypeScript
              </Button>
              <Button 
                type={language === 'javascript' ? 'primary' : 'default'} 
                onClick={() => handleLanguageChange('javascript')}
                style={{ marginRight: '8px' }}
              >
                JavaScript
              </Button>
              <Button 
                type={language === 'python' ? 'primary' : 'default'} 
                onClick={() => handleLanguageChange('python')}
              >
                Python
              </Button>
            </div>
            <Button 
              type="primary" 
              onClick={handleAnalyze} 
              // loading={loading}
              icon={<div className="analysis-icon" />} // 可替换为实际图标
            >
              分析代码质量
            </Button>
          </div>
          
          {/* 引入子组件并传参 */}
          <CodeEditor 
            value={code} // 传递当前代码内容
            language={language} // 传递当前语言类型
            onChange={handleCodeChange} // 传递代码变化回调
            onAnalyze={handleAnalyze} // 传递分析触发回调（可选）
          />
        </Card>
      </Col>
    </Row>
  );
};

export default EditorPage;



