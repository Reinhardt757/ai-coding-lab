# 项目宪法（Constitution）

> \_defaults：所有场景的 spec 均不得违反本节；若题目明确要求偏离，在对应场景的 `03-design.md`「Architecture」中写明**例外原因与期限**。

## 技术栈（锁定）

- 构建：Vite
- 框架：React 19 + TypeScript
- 状态：单场景、单视图或局部 UI 用 React hooks（`useState` / `useReducer`）；**跨组件或需共享**的状态优先 **zustand**（引入时须在 `package.json` 声明依赖，并在场景 `03-design.md`「Architecture」简述 store 边界）。题目若要求其它方案，按 `_defaults` 在 design 中写例外。

## 场景实现结构（锁定）

`src/features/scenarios/<场景 id>/` 内按业务能力分目录；不在 `App.tsx` 根堆场景实现。复杂题在同场景 `README.md` 补充目录树与依赖关系。

| 约定 | 说明 |
|------|------|
| **场景入口** | 根目录 `<场景>Scenario.tsx`（或等价名）编排**跨视图**状态（全量数据、管道结果、共享写操作回调）与子模块挂载；**不**承担仅某一视图使用的状态（如表格分页）；不在根目录堆 `types` / `seedData` / 管道纯函数。 |
| **PascalCase 子目录** | 按 UI 或领域块命名（如 `OrderList/`、`CheckoutForm/`、`SearchBar/`）；目录内放对应 `*.tsx` 与**同目录** `*.css`。 |
| **瘦 `lib/`** | 仅放与业务无关的通用能力（延迟、请求代际守卫、可复用的写操作封装等）。**不得** import 本场景任意 PascalCase 业务目录。 |
| **列表 / 核心领域目录** | 实体类型、筛选/排序/搜索等纯函数（放在对应领域目录内，**文件名按业务命名**，可单文件拆分；勿默认 `pipeline.ts`）、假数据、列表常量；表格 UI 与**仅表格视图**的状态（分页、`pageRows` 切片等）与 `TableView` / 对应 hook 同域（名称与业务一致，如 `OrderList/`、`ProductCatalog/`）。 |
| **依赖方向** | 领域目录 → `lib/`；其它 UI 目录 → 领域目录（取类型、管道、常量）；`lib/` 不反向依赖业务目录；`src/shared` 不依赖具体场景。 |
| **样式** | 根目录保留场景壳层 CSS（如 `<场景名>.css`）；跨块复用的原子类可放 `<场景名>-shared.css`；各 PascalCase 目录自带模块 CSS，避免单文件上千行。 |

### 领域视图内聚

避免「哑 `XxxSection`」：若组件不持有状态、无副作用、仅把十几个 props 分给子组件，则视为布局层——要么把状态下沉到该视图域（hook 或 `XxxTableView`），要么在场景入口直接组合子组件，不要无意义的中间层。

> 下列 hook/变量名为**多视图列表题示例**，接题时按领域术语重命名（勿照搬固定命名）。

| 要点 | 说明 |
|------|------|
| **状态归属** | **跨视图**：全量实体列表、管道结果集、筛选/排序/已应用搜索、改状态与编辑回调 → 留在 `<场景>Scenario.tsx`（或对应 zustand store）。**仅单视图**：分页索引、每页条数、跳转页输入与校验、`pageRows` 派生 → 归入领域目录内 `useXxxPagination` 或 `XxxTableView`。 |
| **与看板对齐** | 看板类视图优先窄接口：`derivedItems`（派生结果集）+ `onStatusChange` + `onEdit`（± 少量展示 prop）。表格视图通过**一个**聚合组件或 hook 对外，避免平铺十余个 prop。 |
| **推荐结构** | `useListQuery(entities)`（filters / sort / appliedSearch → `derivedItems`）；`useTablePagination(derivedItems)`；`TableView` 消费二者；场景入口只做 wiring。 |
| **筛选/排序语义** | 若筛选/排序进入管道且多视图共用同一派生结果集，在场景 `README.md` 写明「列表查询作用于全局管道，不仅表格」；筛选 UI 可只在表格展示。 |

**反模式自检：**

- `XxxSection` 的 props 很多，但同类 state 仍在场景入口。
- 场景入口的 `useMemo` / `useEffect` 仅服务分页，却与表格 Section 拆在两个文件。

### 领域代码与业务组件注释

场景内**领域纯函数**与**业务组件**（`src/features/scenarios/<场景 id>/` 下 PascalCase 目录中的 `*.tsx`）均须写业务向注释，术语与场景 `README.md`、验收口径（及 `04-specs` AC）一致。注释说明「为什么」及关键约束，不堆砌复述代码。

下列为**结构约定与注释要求**，非本仓库现成文件清单；接题后按场景 `README.md` 与业务语义命名模块（**勿使用**已废弃的固定命名如 `pipeline.ts` / `derive*.ts` / `select*.ts`）。

**纯函数**（领域目录或场景根下的纯函数模块，无 React、无 IO）：

| 要点 | 说明 |
|------|------|
| **注释什么** | 管道**阶段顺序**（例如先筛选与排序，再应用搜索）、非显而易见的边界（空搜索词、大小写、可空字段的排序规则、与 UI 执行顺序对齐）。 |
| **不注释什么** | 一眼可读的 `trim`、简单 `filter` 实现；避免复述代码。 |
| **导出函数** | 每个 `export` 函数至少一行 JSDoc：一句业务语义，必要时 `@param` / `@returns`；组合函数须写明**调用顺序**与前置条件（须在哪一步之后调用）。 |
| **内部 helper** | 仅当规则不直观时注释（例如「空 needle 视为匹配全部」）。 |

```ts
/**
 * 在已筛选、已排序的列表上应用顶栏搜索（标题或负责人，大小写不敏感）。
 * 须在 runListQuery 之后调用，与场景 README 中的管道顺序一致。
 */
export function applySearch(items: Order[], searchQuery: string): Order[] { ... }
```

**业务组件**（领域或视图目录下的 export 组件、自定义 hook）：

| 要点 | 说明 |
|------|------|
| **注释什么** | 组件在流程中的**职责**、与产品/README 对齐的**业务含义**；非显而易见的交互（debounce、慢接口、请求乱序防护、revision 防过期写）；重要 props 的契约（谁提供派生结果集、回调由谁处理写操作）；与管道/多视图相关的约束（筛选是否作用于全局结果集）。 |
| **不注释什么** | 显而易见的 JSX 结构、`onClick` 触发提交等；不必给每个子元素写注释。 |
| **组件 / hook** | export 的组件或 hook 至少一行 JSDoc（文件顶或符号上）：一句话说明用途；props 类型复杂或非直观时，在类型或 JSDoc 中注明关键字段含义。 |
| **文件内逻辑** | 组件内较长 `useEffect`、分支或业务校验处，用简短行内注释标出**业务原因**（与全仓「业务注释」一致）。 |

**测试**：`tests/` 与 `src/` 镜像（Vitest，不含 `tests/e2e/`）；Playwright E2E 在 `tests/e2e/` 同样镜像。领域纯函数测在对应领域路径下（如 `tests/.../<领域目录>/<与源文件同名>.test.ts`），`lib/` 工具单独测。

## 禁止项

- 不引入第二套组件库（除非题目明示）。
- 不把密钥、Cookie、内网 URL 写入仓库。
- 不在 `02-requirements.md` 写实现细节（违反 WHAT 层边界）。

## 质量门禁（本地 `npm run verify`）

- Spec 仓库本身以 **评审与同步** 为主；**自动化门禁**与 `01-vibe-coding` 相同：在 monorepo 根目录执行 `npm run verify`。
- `git commit` 前由 Husky `pre-commit` 自动执行同一套校验（见仓库根 `README.md`）；在子包目录提交同样生效。紧急跳过：`git commit --no-verify`。
- 合并前自检：`requirements` ↔ `design` ↔ `tasks` ↔ `src` 一致。

## 原理（为何需要宪法）

约束前置可避免每个场景的 spec 重复声明同一批栈边界；Agent 在未覆盖场景下也可依据「意图」推导，而非臆造技术选型（规则建议与动机说明成对写）。
