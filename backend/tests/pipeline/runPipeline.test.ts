import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

process.env.PIPELINE_LOGS_DIR = 'tests/.tmp-logs';

import type { ChatMessage } from '../../pipeline/llm/deepseekClient.js';
import { PATHS } from '../../pipeline/config.js';
import { runPipeline } from '../../pipeline/index.js';
import { getLlmLogDir, getRunDir } from '../../pipeline/util/resolveRunDir.js';

vi.mock('../../pipeline/llm/deepseekClient.js', () => ({
  chatCompletion: vi.fn(),
}));

import { chatCompletion } from '../../pipeline/llm/deepseekClient.js';

const fixtureRawNews = join(
  dirname(fileURLToPath(import.meta.url)),
  '../fixtures/raw-news.json',
);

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
    deepDives: [
      {
        title: 'Test hotspot',
        background:
          'Pipeline test background paragraph with enough length for schema validation in automated tests.',
        impactAnalysis:
          'Pipeline test impact analysis paragraph describing market and regulatory implications for validation.',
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
      {
        dimension: 'application',
        insight: 'Application trend for pipeline test.',
        evidenceNewsIds: [primaryId],
      },
      {
        dimension: 'policy',
        insight: 'Policy trend for pipeline test.',
        evidenceNewsIds: [primaryId],
      },
      {
        dimension: 'capital',
        insight: 'Capital trend for pipeline test.',
        evidenceNewsIds: [primaryId],
      },
    ],
    risksOrOpportunities: [
      {
        type: 'risk',
        description: 'Pipeline test risk signal.',
        evidenceNewsIds: [primaryId],
      },
    ],
  });
}

function installChatCompletionMock(): void {
  vi.mocked(chatCompletion).mockImplementation(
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
    mkdirSync(PATHS.logs, { recursive: true });
    copyFileSync(fixtureRawNews, PATHS.rawNewsPath);
  });

  afterAll(() => {
    rmSync(PATHS.logs, { recursive: true, force: true });
  });

  beforeEach(() => {
    installChatCompletionMock();
  });

  it('produces artifacts under logs/<runId>/', async () => {
    const result = await runPipeline({ limit: 5, fetchLatest: false });
    expect(result.itemCount).toBeGreaterThanOrEqual(5);
    expect(result.quarantineCount).toBe(0);

    const runDir = getRunDir(result.runId);
    const structuredPath = join(runDir, 'structured.json');
    const reportMdPath = join(runDir, 'report.md');
    const reportJsonPath = join(runDir, 'report.json');
    const metaPath = join(runDir, 'meta.json');

    expect(existsSync(structuredPath)).toBe(true);
    expect(existsSync(reportMdPath)).toBe(true);
    expect(existsSync(reportJsonPath)).toBe(true);
    expect(existsSync(metaPath)).toBe(true);

    const structured = JSON.parse(readFileSync(structuredPath, 'utf-8')) as {
      items: unknown[];
    };
    expect(structured.items.length).toBe(result.itemCount);

    const reportMd = readFileSync(reportMdPath, 'utf-8');
    expect(reportMd).toContain('## 今日 AI 领域主要热点');

    const reportJson = JSON.parse(
      readFileSync(reportJsonPath, 'utf-8'),
    ) as { hotspots: unknown[] };
    expect(reportJson.hotspots.length).toBeGreaterThan(0);

    expect(
      existsSync(join(getLlmLogDir(result.runId), 'analyze-trace.json')),
    ).toBe(true);
    expect(vi.mocked(chatCompletion).mock.calls.length).toBeGreaterThan(0);
  });
});
