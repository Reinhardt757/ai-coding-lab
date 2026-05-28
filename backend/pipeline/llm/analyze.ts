/**
 * 跨条聚合分析（analyze 阶段）。
 *
 * 整轮流水线仅 1 次 DeepSeek 调用；输入为 assembleAnalyzePayload 产出的摘要与统计，
 * 不含各条原文 content（笔试合规要求）。
 *
 * 落盘分工：
 *   - analysis.json：由 runPipeline 写入 run 根目录，供 GET /api/analysis
 *   - llm/analyze-trace.json：本模块写入，供审计与调试
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONFIG, PATHS } from '../config.js';
import { getLlmLogDir } from '../util/resolveRunDir.js';
import {
  AnalysisResultSchema,
  type AnalysisResult,
} from '../../schema/analysis-result.js';
import { chatCompletion } from './deepseekClient.js';
import { parseJsonResponse } from './parseJsonResponse.js';
import { loadPrompt, renderTemplate } from '../util/promptTemplate.js';
import type { AnalyzePayload } from './assembleAnalyzePayload.js';

/**
 * 调用 DeepSeek 生成热点/趋势/风险分析，并通过 AnalysisResultSchema 校验。
 * @throws Zod 校验失败或网络错误（由 deepseekClient 重试后仍失败）
 */
export async function callAnalyze(
  payload: AnalyzePayload,
  runId: string,
): Promise<AnalysisResult> {
  const logDir = getLlmLogDir(runId);
  mkdirSync(logDir, { recursive: true });

  const payloadJson = JSON.stringify(payload);
  const messages = [
    {
      role: 'system' as const,
      content: loadPrompt(join(PATHS.prompts, 'analyze.system.md')),
    },
    {
      role: 'user' as const,
      content: renderTemplate(
        loadPrompt(join(PATHS.prompts, 'analyze.user.md')),
        { payloadJson },
      ),
    },
  ];
  const content = await chatCompletion({
    messages,
    temperature: CONFIG.tempAnalyze,
    maxTokens: CONFIG.maxTokensAnalyze,
  });
  const raw = parseJsonResponse(content);

  writeFileSync(
    join(logDir, 'analyze-trace.json'),
    JSON.stringify({ at: new Date().toISOString(), response: raw }, null, 2),
  );

  return AnalysisResultSchema.parse(raw);
}
