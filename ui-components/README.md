# @ai-coding-lab/ui-components

两子应用共用的壳与通用 UI。场景题业务写在各子包 `src/features/scenarios/`，不要放在本包。

## 目录约定

```text
src/
  index.ts
  <ComponentName>/
    <ComponentName>.tsx   # 顶部 import './<ComponentName>.css'
    <ComponentName>.css
    index.ts
```

| 项 | 说明 |
|----|------|
| 组件 | `LabShell/` 等：tsx + 同名 css + index.ts |
| 样式 | 在组件 tsx 内 `import './X.css'`，子项目只 import 组件即可带上样式 |
| 依赖 | 组件目录之间不要互相 import；共用逻辑放 `src/shared/` |

## 新增组件

1. 建 `src/<ComponentName>/`（PascalCase），tsx 内引入同名 css。
2. 在 `src/index.ts` 增加：`export { ComponentName } from './ComponentName'`。

子项目：`import { LabShell } from '@ai-coding-lab/ui-components'`。
