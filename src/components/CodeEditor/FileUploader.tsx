import { useState } from 'react';
import { Button, Upload, message, Tooltip } from 'antd';
import { Upload as UploadOutlined} from 'lucide-react';
import type { UploadProps } from 'antd';

interface FileUploaderProps {
  onFileLoaded: (content: string, language: string) => void;
}

// 支持的文件类型映射
const FILE_EXTENSIONS: Record<string, string> = {
  '.ts': 'typescript',
  '.tsx': 'typescript',
  '.js': 'javascript',
  '.jsx': 'javascript',
  '.py': 'python',
  '.java': 'java',
  '.html': 'html',
  '.css': 'css',
};

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileLoaded }) => {
  const [loading, setLoading] = useState(false);

  const handleFileUpload: UploadProps['beforeUpload'] = async (file) => {
    // 验证文件大小（最大5MB）
    if (file.size > 5 * 1024 * 1024) {
      message.error('文件大小不能超过5MB');
      return false;
    }

    // 验证文件类型
    const fileExtension = file.name.substring(file.name.lastIndexOf('.'));
    const supportedLanguages = Object.keys(FILE_EXTENSIONS);
    
    if (!supportedLanguages.includes(fileExtension)) {
      message.error(`不支持的文件类型，支持类型: ${supportedLanguages.join(', ')}`);
      return false;
    }

    setLoading(true);
    
    try {
      // 读取文件内容
      const content = await readFileContent(file);
      const language = FILE_EXTENSIONS[fileExtension];
      
      // 将内容传递给编辑器
      onFileLoaded(content, language);
      message.success(`文件 ${file.name} 导入成功`);
    } catch (error) {
      message.error('文件读取失败，请重试');
      console.error('File read error:', error);
    } finally {
      setLoading(false);
    }

    // 阻止自动上传
    return false;
  };

  // 读取文件内容方法
  const readFileContent = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (typeof e.target?.result === 'string') {
          resolve(e.target.result);
        } else {
          reject(new Error('无法读取文件内容'));
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  };

  return (
    <Upload
      name="code-file"
      beforeUpload={handleFileUpload}
      showUploadList={false}
    >
      <Tooltip title="上传代码文件 (.ts, .js, .py, .java等)">
        <Button 
          type="default" 
          icon={<UploadOutlined />} 
          loading={loading}
          style={{ marginBottom: 16 }}
        >
          上传文件
        </Button>
      </Tooltip>
    </Upload>
  );
};