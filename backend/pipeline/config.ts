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
  cache: join(ROOT, '.cache/extract'),
};

/**
 * 流水线与 HTTP 服务运行时配置；均可通过 `backend/.env` 或环境变量覆盖。
 */
export const CONFIG = {
  /** Hono API 监听端口；环境变量 `PORT`，默认 3920 */
  port: Number(process.env.PORT ?? 3920),
  /** DeepSeek API Key；环境变量 `DEEPSEEK_API_KEY`，未配置时 extract/analyze 会失败 */
  get deepseekApiKey() {
    return process.env.DEEPSEEK_API_KEY ?? '';
  },
  /** DeepSeek 接口根地址；环境变量 `DEEPSEEK_BASE_URL` */
  deepseekBaseUrl: process.env.DEEPSEEK_BASE_URL ?? 'https://api.deepseek.com',
  /** 对话模型名；环境变量 `DEEPSEEK_MODEL`，extract 与 analyze 共用 */
  deepseekModel: process.env.DEEPSEEK_MODEL ?? 'deepseek-chat',
  /** extract 阶段采样温度；环境变量 `LLM_TEMPERATURE_EXTRACT`，偏低以保证 JSON 稳定 */
  tempExtract: Number(process.env.LLM_TEMPERATURE_EXTRACT ?? 0.2),
  /** analyze 阶段采样温度；环境变量 `LLM_TEMPERATURE_ANALYZE` */
  tempAnalyze: Number(process.env.LLM_TEMPERATURE_ANALYZE ?? 0.4),
  /** 单条 extract 最大生成 token；环境变量 `LLM_MAX_TOKENS_EXTRACT` */
  maxTokensExtract: Number(process.env.LLM_MAX_TOKENS_EXTRACT ?? 1200),
  /** 整批 analyze 最大生成 token；环境变量 `LLM_MAX_TOKENS_ANALYZE` */
  maxTokensAnalyze: Number(process.env.LLM_MAX_TOKENS_ANALYZE ?? 2500),
  /** ingest 截断后正文最大字符数；环境变量 `INGEST_MAX_CHARS`，控制单条送入模型的长度 */
  ingestMaxChars: Number(process.env.INGEST_MAX_CHARS ?? 2500),
  /** 并行 extract 条数上限；环境变量 `EXTRACT_CONCURRENCY`，过大易触发限流 429 */
  extractConcurrency: Number(process.env.EXTRACT_CONCURRENCY ?? 3),
  /** Prompt 版本号，参与 extract 本地缓存键；改 prompt 文件后应递增或清 `.cache/extract` */
  promptVersion: process.env.PROMPT_VERSION ?? '1',
  /** 为 true（`ENABLE_EXTRACT_CACHE=1`）时复用 `.cache/extract` 中已有 extract 结果，省 token；重试轮次不走缓存 */
  enableExtractCache: process.env.ENABLE_EXTRACT_CACHE === '1',
  /** 为 true（`SKIP_NEWS_FETCH=1`）时跳过 fetch，直接读已有 `news_raw.json` */
  get skipNewsFetch() {
    return process.env.SKIP_NEWS_FETCH === '1';
  },
};
