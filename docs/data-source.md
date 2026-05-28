# 数据源说明

## 来源

流水线默认先执行 [`backend/data/scripts/fetch_news.py`](../backend/data/scripts/fetch_news.py)，写入 `backend/data/raw/news_raw.json`（**不提交 Git**）。

数据源与字段明细见 [backend/data/raw/DATA_SOURCES.md](../backend/data/raw/DATA_SOURCES.md)。

## 选取理由

- **覆盖面**：英文科技媒体 + 中文产业媒体 + 社区/论文，符合 AI 舆情「多视角」需求
- **可复现**：提供抓取脚本，可定期刷新；笔试提交使用入库 demo run [`backend/logs/20260528-004356/`](../backend/logs/20260528-004356/)
- **结构化友好**：条目含 `id`、`title`、`content`、`source`、`published_at`，便于 ingest 截断与逐条 extract

## 数据特点

- 每源最多 10 条、合并去重后最多 80 条近期 AI 相关条目，中英混合
- 正文长度不一，ingest 阶段统一截断至 `INGEST_MAX_CHARS`（默认 2500）
- 长摘要（≥200 字）优先作为 extract 输入，降低 token 与噪声

## 与笔试要求对照

| 要求 | 本仓库做法 |
| ---- | ---------- |
| 10～20 条 AI 相关新闻 | demo run 结构化 **20** 条；抓取上限 80 条 |
| 中英文混合 | TechCrunch / The Verge + 量子位 / 机器之心 / 知乎热榜等 |
| 标题、正文、来源、时间 | 统一字段见 DATA_SOURCES.md |
| 说明选择理由 | 上表 + DATA_SOURCES.md 各源说明 |
