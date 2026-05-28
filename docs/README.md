# 说明文档索引

笔试提交说明。快速启动见 [README.md](../README.md)；Agent 见 [AGENTS.md](../AGENTS.md)。

## 第七章对照

| 考察项 | 文档 | 代码 / 样例 |
| ------ | ---- | ----------- |
| 数据源 | [data-source.md](data-source.md)、[DATA_SOURCES.md](../backend/data/raw/DATA_SOURCES.md) | [fetch_news.py](../backend/data/scripts/fetch_news.py) |
| 系统设计 | [architecture.md](architecture.md) | `backend/http/`、`front/` |
| Schema | [schema-design.md](schema-design.md) | `backend/schema/`、extract prompts |
| AI 使用 | [ai-usage.md](ai-usage.md) | `backend/pipeline/llm/`、prompts |
| 核心流程 | [pipeline.md](pipeline.md) | [pipeline/index.ts](../backend/pipeline/index.ts) |
| 输出示例 | [output-sample.md](output-sample.md) | [logs/20260528-004356/](../backend/logs/20260528-004356/) |

## 文档列表

[exam-brief.md](exam-brief.md) · [architecture.md](architecture.md) · [data-source.md](data-source.md) · [schema-design.md](schema-design.md) · [ai-usage.md](ai-usage.md) · [pipeline.md](pipeline.md) · [output-sample.md](output-sample.md)

## 限制条件（第五节）

见 [exam-brief.md](exam-brief.md#五限制条件) 与 [ai-usage.md](ai-usage.md)、[pipeline.md](pipeline.md)、[architecture.md](architecture.md)。

## 提交物路径

| 项 | 路径 |
| -- | ---- |
| 代码 | `backend/` + `front/` |
| 原始数据 | 本地 `backend/data/raw/news_raw.json` |
| 输出示例 | `backend/logs/20260528-004356/` |
| 说明 | 本目录 `docs/` |

## 阅卷 5 分钟

1. [output-sample.md](output-sample.md)  
2. [pipeline.md](pipeline.md)  
3. [ai-usage.md](ai-usage.md)  

Spec 见 [front/spec/](../front/spec/)（非主阅卷文档）。
