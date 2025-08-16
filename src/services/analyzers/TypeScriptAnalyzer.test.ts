import { describe, it, expect, beforeEach } from 'vitest';
import { TypeScriptAnalyzer } from './TypeScriptAnalyzer';
import type { TSAnalysisResult } from '@/types/analysis';

describe('TypeScriptAnalyzer', () => {
  let analyzer: TypeScriptAnalyzer;

  beforeEach(() => {
    analyzer = new TypeScriptAnalyzer();
  });

  describe('Basic Properties', () => {
    it('should return correct language name', () => {
      expect(analyzer.getLanguageName()).toBe('typescript');
    });

    it('should return correct supported extensions', () => {
      const extensions = analyzer.getSupportedExtensions();
      expect(extensions).toEqual(['.ts', '.tsx']);
    });
  });

  describe('Code Analysis', () => {
    it('should analyze simple TypeScript code', () => {
      const code = `
        function add(a: number, b: number): number {
          return a + b;
        }
      `;

      const result: TSAnalysisResult = analyzer.analyze(code);

      expect(result).toBeDefined();
      expect(result.cyclomaticComplexity).toBeGreaterThanOrEqual(1);
      expect(result.cognitiveComplexity).toBeGreaterThanOrEqual(0);
      expect(result.maintainabilityIndex).toBeGreaterThan(0);
      expect(result.functions).toBeDefined();
      expect(result.codeSmells).toBeDefined();
      expect(result.security).toBeDefined();
      expect(result.errors).toBeDefined();
    });

    it('should detect syntax errors', () => {
      const invalidCode = `
        function add(a: number, b: number): number {
          return a + b
        // Missing closing brace
      `;

      const result: TSAnalysisResult = analyzer.analyze(invalidCode);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should analyze complex code with higher complexity', () => {
      const complexCode = `
        function complexFunction(x: number): string {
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

      const result: TSAnalysisResult = analyzer.analyze(complexCode);
      expect(result.cyclomaticComplexity).toBeGreaterThan(1);
      expect(result.cognitiveComplexity).toBeGreaterThan(1);
    });

    it('should handle empty code', () => {
      const result: TSAnalysisResult = analyzer.analyze('');
      expect(result).toBeDefined();
      expect(result.cyclomaticComplexity).toBe(1); // Base complexity is 1
      expect(result.functions).toHaveLength(0);
    });

    it('should analyze class with methods', () => {
      const classCode = `
        class Calculator {
          private value: number = 0;

          add(x: number): Calculator {
            this.value += x;
            return this;
          }

          multiply(x: number): Calculator {
            this.value *= x;
            return this;
          }

          getValue(): number {
            return this.value;
          }
        }
      `;

      const result: TSAnalysisResult = analyzer.analyze(classCode);
      expect(result.functions.length).toBeGreaterThan(0);
      expect(result.cyclomaticComplexity).toBeGreaterThan(0);
    });

    it('should detect TypeScript-specific features', () => {
      const tsCode = `
        interface User {
          id: number;
          name: string;
          email?: string;
        }

        type UserRole = 'admin' | 'user' | 'guest';

        function processUser<T extends User>(user: T, role: UserRole): T {
          console.log(\`Processing user \${user.name} with role \${role}\`);
          return user;
        }

        enum Status {
          Active = 'active',
          Inactive = 'inactive'
        }
      `;

      const result: TSAnalysisResult = analyzer.analyze(tsCode);
      expect(result).toBeDefined();
      expect(result.functions.length).toBeGreaterThan(0);
    });

    it('should handle async/await code', () => {
      const asyncCode = `
        async function fetchData(url: string): Promise<any> {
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

      const result: TSAnalysisResult = analyzer.analyze(asyncCode);
      expect(result.cyclomaticComplexity).toBeGreaterThan(1); // try-catch adds complexity
      expect(result.functions.length).toBeGreaterThan(0);
    });

    it('should analyze arrow functions', () => {
      const arrowCode = `
        const users = [
          { id: 1, name: 'Alice', age: 30 },
          { id: 2, name: 'Bob', age: 25 },
          { id: 3, name: 'Charlie', age: 35 }
        ];

        const getAdultUsers = () => users.filter(user => user.age >= 18);
        const getUserNames = () => users.map(user => user.name);
        const findUserById = (id: number) => users.find(user => user.id === id);
      `;

      const result: TSAnalysisResult = analyzer.analyze(arrowCode);
      expect(result.functions.length).toBeGreaterThan(0);
    });

    it('should handle JSX in TSX files', () => {
      const jsxCode = `
        import React from 'react';

        interface Props {
          title: string;
          count: number;
        }

        const Component: React.FC<Props> = ({ title, count }) => {
          const handleClick = () => {
            console.log('Clicked');
          };

          return (
            <div>
              <h1>{title}</h1>
              <p>Count: {count}</p>
              <button onClick={handleClick}>Click me</button>
            </div>
          );
        };

        export default Component;
      `;

      const result: TSAnalysisResult = analyzer.analyze(jsxCode);
      expect(result).toBeDefined();
      expect(result.functions.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling', () => {
    it('should handle malformed TypeScript code gracefully', () => {
      const malformedCode = `
        function test(
          // Incomplete function
      `;

      const result: TSAnalysisResult = analyzer.analyze(malformedCode);
      expect(result).toBeDefined();
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should handle very long code without crashing', () => {
      const longCode = 'const x = 1;\n'.repeat(1000);
      
      const result: TSAnalysisResult = analyzer.analyze(longCode);
      expect(result).toBeDefined();
    });
  });
});