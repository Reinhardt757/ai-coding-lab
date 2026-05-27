import { spawnSync } from 'node:child_process';
import { PATHS } from './config.js';

/**
 * 调用 `data/scripts/fetch_news.py` 拉取多源 RSS/API 数据，写入 `data/raw/news_raw.json`。
 * 需本机已安装 Python 3；单源失败不阻塞（见脚本 stderr）。
 */
export function fetchLatestRawNews(): void {
  const result = spawnSync('python3', [PATHS.fetchScript], {
    cwd: PATHS.root,
    stdio: 'inherit',
    env: process.env,
  });

  if (result.error) {
    throw new Error(
      `无法执行 fetch_news.py：${result.error.message}（请确认已安装 python3）`,
    );
  }
  if (result.status !== 0) {
    throw new Error(
      `fetch_news.py 退出码 ${result.status ?? 'unknown'}，未生成有效 news_raw.json`,
    );
  }
}
