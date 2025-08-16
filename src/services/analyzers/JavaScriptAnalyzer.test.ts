import { describe, it, expect, beforeEach } from 'vitest';
import { JavaScriptAnalyzer } from './JavaScriptAnalyzer';
import type { JSAnalysisResult } from '@/types/analysis';

describe('JavaScriptAnalyzer', () => {
  let analyzer: JavaScriptAnalyzer;

  beforeEach(() => {
    analyzer = new JavaScriptAnalyzer();
  });

  describe('Basic Properties', () => {
    it('should return correct language name', () => {
      expect(analyzer.getLanguageName()).toBe('javascript');
    });

    it('should return correct supported extensions', () => {
      const extensions = analyzer.getSupportedExtensions();
      expect(extensions).toEqual(['.js', '.jsx', '.mjs']);
    });
  });

  describe('Code Analysis', () => {
    it('should analyze simple JavaScript code', () => {
      const code = `
        function add(a, b) {
          return a + b;
        }
      `;

      const result: JSAnalysisResult = analyzer.analyze(code);

      expect(result).toBeDefined();
      expect(result.cyclomaticComplexity).toBeGreaterThanOrEqual(1);
      expect(result.cognitiveComplexity).toBeGreaterThanOrEqual(0);
      expect(result.maintainabilityIndex).toBeGreaterThan(0);
      expect(result.functions).toBeDefined();
      expect(result.codeSmells).toBeDefined();
      expect(result.security).toBeDefined();
      expect(result.errors).toBeDefined();
      expect(result.esVersion).toBeDefined();
      expect(result.moduleType).toBeDefined();
    });

    it('should detect ES6+ features', () => {
      const es6Code = `
        const arrow = (x) => x * 2;
        const [a, b] = [1, 2];
        const {name, age} = person;
        const template = \`Hello \${name}\`;
        
        class MyClass {
          constructor(value) {
            this.value = value;
          }
        }
      `;

      const result: JSAnalysisResult = analyzer.analyze(es6Code);
      expect(result.esVersion).toBeDefined();
      expect(result.functions.length).toBeGreaterThan(0);
    });

    it('should detect CommonJS module type', () => {
      const commonjsCode = `
        const fs = require('fs');
        const path = require('path');
        
        function readFile(filename) {
          return fs.readFileSync(path.join(__dirname, filename), 'utf8');
        }
        
        module.exports = { readFile };
      `;

      const result: JSAnalysisResult = analyzer.analyze(commonjsCode);
      expect(result.moduleType).toBe('commonjs');
    });

    it('should detect ES module type', () => {
      const esmCode = `
        import fs from 'fs';
        import path from 'path';
        
        export function readFile(filename) {
          return fs.readFileSync(path.join(process.cwd(), filename), 'utf8');
        }
        
        export default readFile;
      `;

      const result: JSAnalysisResult = analyzer.analyze(esmCode);
      expect(result.moduleType).toBe('esm');
    });

    it('should detect script module type', () => {
      const scriptCode = `
        function simpleFunction() {
          console.log('Hello World');
        }
        
        var globalVar = 'test';
      `;

      const result: JSAnalysisResult = analyzer.analyze(scriptCode);
      expect(result.moduleType).toBe('script');
    });

    it('should analyze complex JavaScript code', () => {
      const complexCode = `
        function complexFunction(x) {
          if (x > 10) {
            if (x > 20) {
              for (let i = 0; i < x; i++) {
                if (i % 2 === 0) {
                  console.log(i);
                }
              }
              return 'very high';
            }
            return 'high';
          } else if (x > 5) {
            return 'medium';
          } else {
            return 'low';
          }
        }
      `;

      const result: JSAnalysisResult = analyzer.analyze(complexCode);
      expect(result.cyclomaticComplexity).toBeGreaterThan(1);
      expect(result.cognitiveComplexity).toBeGreaterThan(1);
    });

    it('should handle async/await JavaScript code', () => {
      const asyncCode = `
        async function fetchData(url) {
          try {
            const response = await fetch(url);
            if (!response.ok) {
              throw new Error('Network error');
            }
            return await response.json();
          } catch (error) {
            console.error('Fetch error:', error);
            throw error;
          }
        }
      `;

      const result: JSAnalysisResult = analyzer.analyze(asyncCode);
      expect(result.cyclomaticComplexity).toBeGreaterThan(1);
      expect(result.functions.length).toBeGreaterThan(0);
    });

    it('should analyze arrow functions and higher-order functions', () => {
      const functionalCode = `
        const users = [
          { id: 1, name: 'Alice', age: 30 },
          { id: 2, name: 'Bob', age: 25 },
          { id: 3, name: 'Charlie', age: 35 }
        ];

        const getAdultUsers = () => users.filter(user => user.age >= 18);
        const getUserNames = () => users.map(user => user.name);
        const findUserById = (id) => users.find(user => user.id === id);
        
        const processUsers = (processor) => {
          return (userList) => processor(userList);
        };
      `;

      const result: JSAnalysisResult = analyzer.analyze(functionalCode);
      expect(result.functions.length).toBeGreaterThan(0);
    });

    it('should handle JSX in JavaScript files', () => {
      const jsxCode = `
        const React = require('react');

        function Component(props) {
          const handleClick = () => {
            console.log('Clicked');
          };

          return (
            React.createElement('div', null,
              React.createElement('h1', null, props.title),
              React.createElement('button', { onClick: handleClick }, 'Click me')
            )
          );
        }

        module.exports = Component;
      `;

      const result: JSAnalysisResult = analyzer.analyze(jsxCode);
      expect(result).toBeDefined();
      expect(result.functions.length).toBeGreaterThan(0);
    });

    it('should detect syntax errors in JavaScript', () => {
      const invalidCode = `
        function add(a, b) {
          return a + b
        // Missing closing brace
      `;

      const result: JSAnalysisResult = analyzer.analyze(invalidCode);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should handle empty code', () => {
      const result = analyzer.analyze('');
      expect(result).toBeDefined();
      expect(result.cyclomaticComplexity).toBe(1); // Base complexity is 1
      expect(result.functions).toHaveLength(0);
      expect(result.moduleType).toBe('script');
    });

    it('should analyze generator functions', () => {
      const generatorCode = `
        function* fibonacci() {
          let a = 0, b = 1;
          while (true) {
            yield a;
            [a, b] = [b, a + b];
          }
        }
        
        function* range(start, end) {
          for (let i = start; i < end; i++) {
            yield i;
          }
        }
      `;

      const result: JSAnalysisResult = analyzer.analyze(generatorCode);
      expect(result.functions.length).toBeGreaterThan(0);
      expect(result.cyclomaticComplexity).toBeGreaterThan(0);
    });

    it('should handle destructuring and spread operators', () => {
      const modernJsCode = `
        const obj = { a: 1, b: 2, c: 3 };
        const { a, ...rest } = obj;
        
        const arr = [1, 2, 3, 4, 5];
        const [first, second, ...remaining] = arr;
        
        function mergeObjects(...objects) {
          return Object.assign({}, ...objects);
        }
        
        const newArr = [...arr, 6, 7, 8];
      `;

      const result: JSAnalysisResult = analyzer.analyze(modernJsCode);
      expect(result).toBeDefined();
      expect(result.functions.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling', () => {
    it('should handle malformed JavaScript code gracefully', () => {
      const malformedCode = `
        function test(
          // Incomplete function
      `;

      const result: JSAnalysisResult = analyzer.analyze(malformedCode);
      expect(result).toBeDefined();
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should handle very long code without crashing', () => {
      const longCode = 'const x = 1;\n'.repeat(1000);
      
      const result: JSAnalysisResult = analyzer.analyze(longCode);
      expect(result).toBeDefined();
    });
  });
});