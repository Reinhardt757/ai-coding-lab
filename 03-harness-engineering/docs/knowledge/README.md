# Knowledge snippets（小型说明）

面向 Agent **按需查阅**：每条文档解决一类问题，控制在可读的一屏内；优先结构化（列表、表格）而非长段落。

## 命名建议

```
docs/knowledge/<domain>-<topic>.md
```

示例：`ui-forms-validation.md`、`api-error-shape.md`

## 条目模板

```markdown
# 标题

## 结论（一句话）

## 规则

## 动机与违反后果

## 示例（可选）
```

## 与 Spec 项目的关系

- `02-spec-coding` 用 **场景级** `requirements/design/tasks` 固化单次变更。
- 本项目用 **跨场景可复用的短文说明** 固化口径；二者互补。
