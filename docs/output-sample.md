# 输出结果示例

本仓库入库一份完整 demo run，runId：**`20260528-004356`**。

## 文件与 API 对照

| 产出 | 磁盘路径 | API |
| ---- | -------- | --- |
| 结构化列表（20 条） | [structured.json](../backend/logs/20260528-004356/structured.json) | `GET /api/structured?runId=20260528-004356` |
| 图表数据 | [charts.json](../backend/logs/20260528-004356/charts.json) | `GET /api/charts?runId=20260528-004356` |
| 四节日报 JSON | [report.json](../backend/logs/20260528-004356/report.json) | `GET /api/report?runId=20260528-004356` |
| 可读 Markdown 日报 | [report.md](../backend/logs/20260528-004356/report.md) | （仅落盘样例，API 不读） |
| 原始 analyze | [analysis.json](../backend/logs/20260528-004356/analysis.json) | `GET /api/analysis?runId=20260528-004356` |
| 运行元信息 | [meta.json](../backend/logs/20260528-004356/meta.json) | `GET /api/meta`（若此为最新完整 run） |

## 日报节选（来自 report.md）

### 今日 AI 领域主要热点

1. **AI编程初创公司Cognition估值250亿美元** — Cognition以250亿美元估值融资10亿美元，估值八个月内翻倍，显示AI编程工具市场热度极高。
2. **Robinhood允许AI代理自主交易股票** — Robinhood推出为AI代理开设独立账户的功能，引发对金融自动化与风险控制的讨论。
3. **YouTube加强AI生成内容标签** — YouTube将AI标签移至更显眼位置，并自动标记AI生成内容，提升透明度。
4. **中国AI人才外流趋势逆转** — 由于政策支持和国内机会，中国正越来越多地留住顶尖AI人才，可能改变全球AI人才格局。

### 重要事件深度总结（节选）

**AI编程初创公司Cognition估值250亿美元**

Cognition以250亿美元估值融资10亿美元，估值八个月内翻倍，显示AI编程工具市场热度极高。

影响程度：high

完整四节见 [report.md](../backend/logs/20260528-004356/report.md)。

## Web 看板预览

无需 DeepSeek Key 即可浏览 demo 产出：

```bash
# 仓库根目录
npm install
npm run dev:backend   # :3920
npm run dev:front     # :5174，/api 代理到 backend
```

浏览器打开 [http://localhost:5174](http://localhost:5174)：

- **结构化结果 Tab**：20 条结构化新闻 + 话题/事件类型 ECharts 图表（可点击筛选列表）
- **分析日报 Tab**：四节文字报告（热点 / 深度 / 趋势 / 风险）

## 重新生成

配置 `backend/.env` 中的 `DEEPSEEK_API_KEY` 后，在 Web 看板点击「重新生成」，或执行：

```bash
npm run pipeline:daily
```

新产出写入 `backend/logs/<新 runId>/`，格式与 demo run 相同。
