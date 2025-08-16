export interface CodeEditorProps {
  value: string; // 编辑器当前代码内容
  language: string; // 代码语言（如'typescript'、'javascript'、'python'等）
  onChange: (value: string) => void; // 代码变化时的回调函数
  onAnalyze?: () => void; // 分析按钮点击回调（可选）
  height?: string; // 编辑器高度（可选）
}