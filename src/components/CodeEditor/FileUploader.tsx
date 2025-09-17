import { useState } from "react";
import { useSelector } from 'react-redux';
import { FileUploader as FlexiFileUploader, ThemeProvider } from "@daomu/flexi-ui";
import type { UploadFile } from "@daomu/flexi-ui";
import type { RootState } from '@/store/index';
import './CodeEditor.css' 

interface FileUploaderProps {
  onFileLoaded: (content: string, language: string) => void;
}

// 支持的文件类型映射
const FILE_EXTENSIONS: Record<string, string> = {
  ".ts": "typescript",
  ".tsx": "typescriptreact",
  ".js": "javascript",
  ".jsx": "javascriptreact",
  ".html": "html",
  ".css": "css",
};

// 简单的消息提示函数，替代antd的message
const showMessage = {
  error: (msg: string) => {
    console.error(msg);
    alert(`错误: ${msg}`);
  },
  success: (msg: string) => {
    console.log(msg);
    // 可以使用更优雅的提示方式，这里简化处理
  }
};

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileLoaded }) => {
  const [loading, setLoading] = useState(false);
  // 从Redux获取主题状态
  const theme = useSelector((state: RootState) => state.ui.theme);

  // 读取文件内容方法
  const readFileContent = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (typeof e.target?.result === "string") {
          resolve(e.target.result);
        } else {
          reject(new Error("无法读取文件内容"));
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  };

  // 适配beforeUpload逻辑
  const handleBeforeUpload = async (file: File): Promise<boolean> => {
    // 验证文件大小（最大5MB）
    if (file.size > 5 * 1024 * 1024) {
      showMessage.error("文件大小不能超过5MB");
      return false;
    }

    // 验证文件类型
    const fileExtension = file.name.substring(file.name.lastIndexOf("."));
    const supportedLanguages = Object.keys(FILE_EXTENSIONS);

    if (!supportedLanguages.includes(fileExtension)) {
      showMessage.error(
        `不支持的文件类型，支持类型: ${supportedLanguages.join(", ")}`
      );
      return false;
    }

    return true;
  };

  // 处理文件上传成功
  const handleSuccess = async (uploadFile: UploadFile) => {
    setLoading(true);

    try {
      // 读取文件内容
      const content = await readFileContent(uploadFile.file);
      const fileExtension = uploadFile.name.substring(
        uploadFile.name.lastIndexOf(".")
      );
      const language = FILE_EXTENSIONS[fileExtension];

      // 将内容传递给编辑器
      onFileLoaded(content, language);
      showMessage.success(`文件 ${uploadFile.name} 导入成功`);
    } catch (error) {
      showMessage.error("文件读取失败，请重试");
      console.error("File read error:", error);
    } finally {
      setLoading(false);
    }
  };

  // 处理上传错误
  const handleError = (uploadFile: UploadFile, error: Error) => {
    showMessage.error(`文件 ${uploadFile.name} 上传失败: ${error.message}`);
    setLoading(false);
  };

  // 处理上传进度
  const handleProgress = (uploadFile: UploadFile, progress: number) => {
    // 可以在这里添加进度显示逻辑
    console.log(`文件 ${uploadFile.name} 上传进度: ${progress}%`);
  };

  return (
    <div   className='mb-16'>
      <div className='file-uploader-container'  >
        <ThemeProvider mode={theme === 'Dark' ? 'dark' : 'light'}>
          <FlexiFileUploader
            action="#" // 由于我们只需要读取文件内容，不需要真正上传到服务器
            urls={{
              check: "http://localhost:3000/upload/check",
              chunk: "http://localhost:3000/upload/chunk",
              merge: "http://localhost:3000/upload/merge",
            }}
            multiple={false} // 代码编辑器通常一次只处理一个文件
            accept=".ts,.tsx,.js,.jsx,.html,.css" // 限制为支持的代码文件类型
            maxSize={5 * 1024 * 1024} // 5MB限制
            maxConcurrent={3} // 最大并发3个文件
            beforeUpload={handleBeforeUpload}
            onSuccess={handleSuccess}
            onError={handleError}
            onProgress={handleProgress}
          />
        </ThemeProvider>
      </div>

      {loading && (
        <div
          // style={{
          //   marginTop: 8,
          //   color: "#1890ff",
          //   fontSize: "14px",
          // }}
          className="mt-2 text-[#1890ff] text-sm"
        >
          正在处理文件...
        </div>
      )}
    </div>
  );
};
