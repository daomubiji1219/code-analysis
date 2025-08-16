// 测试语言检测和Monaco编辑器语言设置
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 读取测试文件
const tsxContent = readFileSync(join(__dirname, 'test-jsx-syntax.tsx'), 'utf-8');

console.log('=== JSX语法检测测试 ===\n');

// 测试JSX语法检测
function hasJsxSyntax(code) {
  const jsxPatterns = [
    /<[A-Z][a-zA-Z0-9]*[^>]*>/,  // 组件标签开始 <Component>
    /<[a-z]+[^>]*>/,             // HTML标签开始 <div>
    /<\/[A-Za-z][a-zA-Z0-9]*>/,  // 结束标签 </div>
    /className=/,                // React特有的className属性
    /onClick=/,                  // 事件处理器
    /return\s*\(/                // return ( 通常后跟JSX
  ];
  
  return jsxPatterns.some(pattern => pattern.test(code));
}

// 测试TypeScript特征检测
function hasTypeScriptFeatures(code) {
  const tsFeatures = [
    /:\s*\w+/,  // 类型注解
    /interface\s+\w+/,  // 接口声明
    /type\s+\w+\s*=/,  // 类型别名
    /<\w+>/,  // 泛型
    /as\s+\w+/,  // 类型断言
  ];
  
  return tsFeatures.some(pattern => pattern.test(code));
}

// 语言检测函数
function detectLanguage(code, filename) {
  // 优先根据文件名检测
  if (filename) {
    const ext = filename.substring(filename.lastIndexOf('.'));
    const extensionMap = {
      '.ts': 'typescript',
      '.tsx': 'typescriptreact',
      '.js': 'javascript',
      '.jsx': 'javascriptreact'
    };
    
    if (extensionMap[ext]) {
      return extensionMap[ext];
    }
  }

  // 检测是否包含JSX语法
  const hasJsx = hasJsxSyntax(code);
  
  // 根据代码内容特征检测
  if (hasTypeScriptFeatures(code)) {
    return hasJsx ? 'typescriptreact' : 'typescript';
  }
  
  return hasJsx ? 'javascriptreact' : 'javascript';
}

console.log('测试文件内容预览:');
console.log(tsxContent.substring(0, 200) + '...');
console.log();

console.log('JSX语法检测结果:', hasJsxSyntax(tsxContent));
console.log('TypeScript特征检测结果:', hasTypeScriptFeatures(tsxContent));
console.log();

console.log('语言检测测试:');
console.log('1. 根据文件名 test-jsx-syntax.tsx:', detectLanguage(tsxContent, 'test-jsx-syntax.tsx'));
console.log('2. 仅根据内容检测:', detectLanguage(tsxContent));
console.log();

console.log('=== Monaco编辑器语言映射 ===');
const languageMap = {
  'typescript': 'TypeScript',
  'typescriptreact': 'TypeScript React (TSX)',
  'javascript': 'JavaScript',
  'javascriptreact': 'JavaScript React (JSX)'
};

Object.entries(languageMap).forEach(([key, value]) => {
  console.log(`${key} -> ${value}`);
});

console.log('\n✅ 语言检测和映射测试完成!');
console.log('\n📝 使用说明:');
console.log('1. 在编辑器中选择 "TypeScript React" 来编辑 .tsx 文件');
console.log('2. 在编辑器中选择 "JavaScript React" 来编辑 .jsx 文件');
console.log('3. Monaco编辑器现在应该能正确高亮JSX语法而不报错');