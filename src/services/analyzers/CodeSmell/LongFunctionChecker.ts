// services/analyzers/CodeSmell/LongFunctionChecker.ts
import type { CodeSmell } from "@/types/analysis";
import { extractFunctions } from "@/utils/analyzers/extractFunctionInfo";

function detectLongFunctions(code: string): CodeSmell[] {
  const LONG_FUNCTION_THRESHOLD = 50; // 阈值：50行
  const functions = extractFunctions(code);

  return functions
    .filter((fn) => fn.endLine - fn.startLine + 1 > LONG_FUNCTION_THRESHOLD) // 过滤超长函数
    .map((fn) => ({
      type: "long-function", // 异味类型
      severity: "warning", // 严重程度
      message: `Function "${fn.name}" is too long (${
        fn.endLine - fn.startLine + 1
      } lines)`, // 警告信息
      line: fn.startLine, // 问题起始行
      suggestion:
        "Consider breaking this function into smaller, focused functions", // 优化建议
    }));
}


export { detectLongFunctions };
