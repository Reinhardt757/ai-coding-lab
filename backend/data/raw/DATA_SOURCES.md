# 原始数据说明

## 获取方式

运行爬虫脚本：

```bash
python3 data/scripts/fetch_news.py
# 或：npm run fetch:news
```

输出文件：`data/raw/news_raw.json`

## 数据源与选择理由

| 来源 | 类型 | 理由 |
|------|------|------|
| **Hacker News (Algolia API)** | 聚合/社区 | 技术圈对 AI 话题讨论热度高，带得分与评论数，便于后续做「舆情热度」维度 |
| **TechCrunch AI RSS** | 科技媒体 | 英文商业/产品向 AI 报道密集，适合趋势与资本向分析 |
| **The Verge AI RSS** | 科技媒体 | 偏消费与产品体验，与 TechCrunch 形成互补 |
| **量子位 RSS** | 中文科技媒体 | 国内 AI 产业动态、大模型与应用落地报道及时 |
| **机器之心** | 中文科技媒体 | 官方搜索 API 多关键词拉取近期文章（笔试表示例；RSS 已不可用） |
| **arXiv cs.AI** | 官方/学术 | 技术前沿论文，适合「技术趋势」结构化字段（可选，网络不稳定时可能跳过） |
| **知乎热榜** | 社交媒体 | `api.zhihu.com` 热榜，筛选 AI 相关话题（替代 Reddit，国内可访问） |
| **Product Hunt** | 聚合平台 | 全球产品发布与讨论 RSS，补充社区热度 |

## 条数上限

- 每个数据源最多保留 **10** 条（HN 等仍会经 AI 关键词过滤，实际可能少于 10）。
- 全部源合并、按 URL 去重并按时间排序后，最多写入 **80** 条（8 源 × 10）。

## 数据字段

每条记录统一为：

- `id`：来源内唯一标识
- `title`：标题
- `content`：正文或摘要（RSS/HTML 已剥离标签）
- `source`：来源名称
- `published_at`：发布时间（ISO 8601，UTC）
- `url`：原文链接
- `language`：`zh` / `en`（按是否含中文自动判断）

## 抓取时间

见 `news_raw.json` 顶层字段 `fetched_at`。
