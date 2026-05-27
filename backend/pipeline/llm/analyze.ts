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
 * 全批 structured 聚合分析（整轮流水线仅 1 次 DeepSeek）。
 * 业务 analysis.json 由 pipeline/index（runPipeline）写入 run 根目录；此处仅写 llm/analyze-trace.json。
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
