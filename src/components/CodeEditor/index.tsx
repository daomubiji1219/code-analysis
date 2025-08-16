import React from 'react';
import Editor from '@monaco-editor/react';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/index';
import type { CodeEditorProps } from '@/types/editor';
import './CodeEditor.css';

const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  language,
  onChange,
  height = "600px"
}) => {
  // 4. 从Redux获取主题状态（暗黑/明亮模式）
  const theme = useSelector((state: RootState) => state.ui.theme); // 假设Redux中ui.theme存储主题状态

  // 5. 处理编辑器内容变化
  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      onChange(value);
    }
  };

  // 6. 配置编辑器基础选项
  const editorOptions = {
    minimap: { enabled: true },
    fontSize: 14,
    lineNumbers: "on" as 'on',
    automaticLayout: true,
    scrollBeyondLastLine: false,
    folding: true,
  };

  // 7. 渲染编辑器组件
  return (
    <div className="code-editor-container">
      <div className="editor-wrapper">
        <Editor
          height={height}
          language={language}
          value={value}
          theme={theme === 'Dark' ? 'vs-dark' : 'vs'}
          onChange={handleEditorChange}
          options={editorOptions}
        />
      </div>
    </div>
  );
};

export default CodeEditor;