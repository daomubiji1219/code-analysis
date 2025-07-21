// 1. 导入必要依赖
import React from 'react';
import Editor from '@monaco-editor/react'; // Monaco Editor React组件
import { useSelector } from 'react-redux'; // Redux状态获取
import type { RootState } from '@/store/index'; // 导入Redux根状态类型（需提前定义）
import type {CodeEditorProps} from '@/types/editor';


// 3. 实现CodeEditor组件
const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  language,
  onChange,
  onAnalyze
}) => {
  // 4. 从Redux获取主题状态（暗黑/明亮模式）
  const theme = useSelector((state: RootState) => state.ui.theme); // 假设Redux中ui.theme存储主题状态

  // 5. 处理编辑器内容变化
  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      onChange(value); // 将变化后的代码传递给父组件
    }
  };

  // 6. 配置编辑器基础选项
  const editorOptions = {
    minimap: { enabled: true }, // 启用迷你地图
    fontSize: 14, // 字体大小
    lineNumbers: "on" as 'on', // 显示行号
    automaticLayout: true, // 自动适应容器大小
    scrollBeyondLastLine: false, // 禁止滚动超出最后一行
    folding: true, // 启用代码折叠（基础支持）
  };

  // 7. 渲染编辑器组件
  return (
    <div className="code-editor-container" style={{ width: '100%' }}>
      {/* 可选：分析按钮（若需要在编辑器内显示） */}
      {onAnalyze && (
        <button 
          onClick={onAnalyze} 
          style={{ marginBottom: '8px', padding: '6px 12px', backgroundColor: '#1890ff', color: 'white', border: 'none', borderRadius: '4px' }}
        >
          分析代码
        </button>
      )}
      <Editor
        height="600px" // 编辑器高度
        language={language} // 代码语言（如'typescript'、'javascript'）
        value={value} // 绑定代码内容
        theme={theme === 'Dark' ? 'Dark' : 'Light'} // 主题联动（暗黑/明亮）
        onChange={handleEditorChange} // 内容变化回调
        options={editorOptions} // 基础配置选项
      />
    </div>
  );
};

export default CodeEditor;