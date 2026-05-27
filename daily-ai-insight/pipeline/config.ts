import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * 启动时加载 `.env` 到 process.env。
 * 已存在的键不覆盖，便于测试或 CI 注入环境变量。
 */
function loadDotEnv(): void {
  const envPath = join(ROOT, '.env');
  if (!existsSync(envPath)) return;
  const text = readFileSync(envPath, 'utf-8');
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

loadDotEnv();

/** 流水线读写路径约定；前端只读 output/ 经 REST 暴露 */
export const PATHS = {
  root: ROOT,
  /** 由 data/scripts/fetch_news.py 生成，ingest 唯一输入 */
  rawNewsPath: join(ROOT, 'data/raw/news_raw.json'),
  fetchScript: join(ROOT, 'data/scripts/fetch_news.py'),
  /** 单测可设 PIPELINE_OUTPUT_DIR，避免覆盖仓库内提交用 output/ */
  get output() {
    const sub = process.env.PIPELINE_OUTPUT_DIR;
    return sub ? join(ROOT, sub) : join(ROOT, 'output');
  },
  get logs() {
    const sub = process.env.PIPELINE_LOGS_DIR;
    return sub ? join(ROOT, sub) : join(ROOT, 'logs');
  },
  /** extract/analyze 两次仍无法通过 Zod 的条目，不参与 analyze */
  quarantine: join(ROOT, 'data/quarantine'),
  prompts: join(ROOT, 'pipeline/prompts'),
  cache: join(ROOT, '.cache/extract'),
};

export const CONFIG = {
  port: Number(process.env.PORT ?? 3920),
  get deepseekApiKey() {
    return process.env.DEEPSEEK_API_KEY ?? '';
  },
  deepseekBaseUrl: process.env.DEEPSEEK_BASE_URL ?? 'https://api.deepseek.com',
  deepseekModel: process.env.DEEPSEEK_MODEL ?? 'deepseek-chat',
  tempExtract: Number(process.env.LLM_TEMPERATURE_EXTRACT ?? 0.2),
  tempAnalyze: Number(process.env.LLM_TEMPERATURE_ANALYZE ?? 0.4),
  maxTokensExtract: Number(process.env.LLM_MAX_TOKENS_EXTRACT ?? 1200),
  maxTokensAnalyze: Number(process.env.LLM_MAX_TOKENS_ANALYZE ?? 2500),
  ingestMaxChars: Number(process.env.INGEST_MAX_CHARS ?? 2500),
  extractConcurrency: Number(process.env.EXTRACT_CONCURRENCY ?? 3),
  promptVersion: process.env.PROMPT_VERSION ?? '1',
  enableExtractCache: process.env.ENABLE_EXTRACT_CACHE === '1',
  /** 为 1 时流水线不调用 fetch_news.py，直接读已有 raw（加快本地调试） */
  get skipNewsFetch() {
    return process.env.SKIP_NEWS_FETCH === '1';
  },
};
