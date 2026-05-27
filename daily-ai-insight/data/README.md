# 数据域（data）

本目录包含 **原始数据抓取** 与 **流水线输入** 相关资产。

## 目录

| 路径 | 说明 |
| ---- | ---- |
| [`scripts/fetch_news.py`](scripts/fetch_news.py) | 多源 RSS/API 抓取，写入 `raw/news_raw.json` |
| [`raw/DATA_SOURCES.md`](raw/DATA_SOURCES.md) | 数据源、字段与选取理由 |
| `raw/news_raw.json` | 抓取产出（**本地生成**，已 gitignore，不提交） |

## 常用命令

在 `daily-ai-insight` 包根目录执行：

```bash
npm run fetch:news    # 仅抓取
npm run pipeline      # 默认先抓取，再跑 LLM 流水线
```

跳过抓取（须本地已有 `raw/news_raw.json`）：`SKIP_NEWS_FETCH=1 npm run pipeline`
