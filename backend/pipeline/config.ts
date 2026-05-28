/**
 * 流水线路径与运行时配置。
 *
 * 启动时自动加载 backend/.env（不覆盖已有 process.env 键，便于单测注入）。
 * PATHS.logs 可通过 PIPELINE_LOGS_DIR 重定向，避免单测污染仓库 demo run。
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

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

/** 流水线读写路径约定；产物与审计日志均在 logs/<runId>/ */
export const PATHS = {
  root: ROOT,
  /** 由 data/scripts/fetch_news.py 生成，ingest 唯一输入 */
  rawNewsPath: join(ROOT, 'data/raw/news_raw.json'),
  fetchScript: join(ROOT, 'data/scripts/fetch_news.py'),
  /** 单测可设 PIPELINE_LOGS_DIR，避免污染仓库内提交的 demo run */
  get logs() {
    const sub = process.env.PIPELINE_LOGS_DIR;
    return sub ? join(ROOT, sub) : join(ROOT, 'logs');
  },
  prompts: join(ROOT, 'pipeline/prompts'),
  /** extract 本地缓存目录；ENABLE_EXTRACT_CACHE=1 时生效 */
  cache: join(ROOT, '.cache/extract'),
};

/**
 * 流水线与 HTTP 服务运行时配置；均可通过 backend/.env 或环境变量覆盖。
 */
export const CONFIG = {
  /** Hono API 监听端口；环境变量 `PORT`，默认 3920 */
  port: Number(process.env.PORT ?? 3920),
  get deepseekApiKey() {
    return process.env.DEEPSEEK_API_KEY ?? '';
  },
  deepseekBaseUrl: process.env.DEEPSEEK_BASE_URL ?? 'https://api.deepseek.com',
  deepseekModel: process.env.DEEPSEEK_MODEL ?? 'deepseek-chat',
  /** extract 温度偏低，保证 JSON 字段稳定 */
  tempExtract: Number(process.env.LLM_TEMPERATURE_EXTRACT ?? 0.2),
  tempAnalyze: Number(process.env.LLM_TEMPERATURE_ANALYZE ?? 0.4),
  maxTokensExtract: Number(process.env.LLM_MAX_TOKENS_EXTRACT ?? 1200),
  maxTokensAnalyze: Number(process.env.LLM_MAX_TOKENS_ANALYZE ?? 2500),
  /** 单条送入 extract 的正文上限（字符） */
  ingestMaxChars: Number(process.env.INGEST_MAX_CHARS ?? 2500),
  /** 并行 extract 上限；过大易触发 DeepSeek 429 */
  extractConcurrency: Number(process.env.EXTRACT_CONCURRENCY ?? 3),
  /** 参与 extract 缓存键；改 prompt 后应递增或清 .cache/extract */
  promptVersion: process.env.PROMPT_VERSION ?? '1',
  enableExtractCache: process.env.ENABLE_EXTRACT_CACHE === '1',
  get skipNewsFetch() {
    return process.env.SKIP_NEWS_FETCH === '1';
  },
};
