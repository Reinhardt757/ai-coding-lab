import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

process.env.PIPELINE_OUTPUT_DIR = 'tests/.tmp-output';
process.env.PIPELINE_LOGS_DIR = 'tests/.tmp-logs';

import type { ChatMessage } from '../../pipeline/llm/deepseekClient.js';
import { PATHS } from '../../pipeline/config.js';
import { runPipeline } from '../../pipeline/runPipeline.js';

vi.mock('../../pipeline/llm/deepseekClient.js', () => ({
  chatCompletion: vi.fn(),
}));

import { chatCompletion } from '../../pipeline/llm/deepseekClient.js';

const fixtureRawNews = join(
  dirname(fileURLToPath(import.meta.url)),
  '../fixtures/raw-news.json',
);

/** 构造通过 Zod 的 extract 响应 JSON 字符串 */
function structuredJson(newsId: string): string {
  return JSON.stringify({
    id: newsId,
    topics: ['other'],
    entities: [],
    sentiment: 'neutral',
    eventType: 'other',
    oneLineSummary: 'Pipeline test structured summary for automated tests.',
    keyClaims: ['Automated test claim for pipeline validation.'],
    confidence: 0.85,
  });
}

/** 构造通过 AnalysisResultSchema 的 analyze 响应 JSON 字符串 */
function analyzeJson(newsIds: string[]): string {
  const primaryId = newsIds[0] ?? 'news-test-1';
  return JSON.stringify({
    hotspots: [
      {
        title: 'Test hotspot',
        summary: 'Pipeline test hotspot summary.',
        relatedNewsIds: [primaryId],
        impactLevel: 'high',
      },
    ],
    trends: [
      {
        dimension: 'technology',
        insight: 'Pipeline test trend insight.',
        evidenceNewsIds: [primaryId],
      },
    ],
    risksOrOpportunities: [],
  });
}

/** 按 user 消息区分 extract / analyze，避免单测调用真实 DeepSeek */
function installChatCompletionMock(): void {
  vi.mocked(chatCompletion).mockImplementation(
    /** mock 实现：解析 prompt 类型并返回对应 fixture JSON */
    async (opts: { messages: ChatMessage[] }) => {
      const user = opts.messages.find((m) => m.role === 'user')?.content ?? '';
      if (user.startsWith('Analyze the following')) {
        const payload = JSON.parse(
          user.replace(/^Analyze the following payload[^\n]*\n\n/, ''),
        ) as { items: { id: string }[] };
        const ids = payload.items.map((i) => i.id);
        return analyzeJson(ids);
      }
      const idMatch = /^newsId:\s*(\S+)/m.exec(user);
      const newsId = idMatch?.[1] ?? 'unknown';
      return structuredJson(newsId);
    },
  );
}

describe('runPipeline', () => {
  beforeAll(() => {
    mkdirSync(join(PATHS.root, 'data/raw'), { recursive: true });
    mkdirSync(PATHS.output, { recursive: true });
    mkdirSync(PATHS.logs, { recursive: true });
    copyFileSync(fixtureRawNews, PATHS.rawNewsPath);
  });

  afterAll(() => {
    rmSync(PATHS.output, { recursive: true, force: true });
    rmSync(PATHS.logs, { recursive: true, force: true });
  });

  beforeEach(() => {
    installChatCompletionMock();
  });

  it('produces output artifacts for a small batch', async () => {
    const result = await runPipeline({ limit: 5, fetchLatest: false });
    expect(result.itemCount).toBeGreaterThanOrEqual(5);
    expect(result.quarantineCount).toBe(0);

    const structuredPath = join(PATHS.output, 'structured.json');
    const reportPath = join(PATHS.output, 'report.md');
    const metaPath = join(PATHS.output, 'meta.json');

    expect(existsSync(structuredPath)).toBe(true);
    expect(existsSync(reportPath)).toBe(true);
    expect(existsSync(metaPath)).toBe(true);

    const structured = JSON.parse(readFileSync(structuredPath, 'utf-8')) as {
      items: unknown[];
    };
    expect(structured.items.length).toBe(result.itemCount);

    const report = readFileSync(reportPath, 'utf-8');
    expect(report).toContain('## 今日 AI 领域主要热点');

    const logDir = join(PATHS.logs, result.runId);
    expect(existsSync(join(logDir, 'analyze.json'))).toBe(true);
    expect(vi.mocked(chatCompletion).mock.calls.length).toBeGreaterThan(0);
  });
});
