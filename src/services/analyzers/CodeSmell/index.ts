// services/analyzers/CodeSmell/index.ts
import type { CodeSmell } from "@/types/analysis";
import { detectLongFunctions } from "@/services/analyzers/CodeSmell/LongFunctionChecker";
import { detectDeadCode } from "@/services/analyzers/CodeSmell/DeadCodeChecker";
import { detectDuplicativeCode } from "@/services/analyzers/CodeSmell/DuplicativeCodeChecker";

/**
 * 分析代码异味
 * @param code 源代码
 * @param complexity 复杂度报告
 * @returns 代码异味列表
 */
export function analyzeCodeSmells(
  code: string
): CodeSmell[] {
  const codeSmells: CodeSmell[] = [];

  // 检测长函数
  const longFunctions = detectLongFunctions(code);
  codeSmells.push(...longFunctions);

  // 检测死代码
  const deadCode = detectDeadCode(code);
  codeSmells.push(...deadCode);

  // 检测重复代码
  const duplicativeCode = detectDuplicativeCode(code);
  codeSmells.push(...duplicativeCode);

  return codeSmells;
}
