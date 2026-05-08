<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# components

## Purpose

可复用展示与布局组件：底部 Tab 布局、列表卡片、筛选栏、空状态、清洗批次卡片等。每个组件独立目录，包含 `index.tsx` 与 `index.css`，样式与逻辑同地维护。

## Key Files

_无根级单文件；按子目录组织。_

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `ClothCard/` | 单件衣物卡片（见 `ClothCard/AGENTS.md`） |
| `EmptyState/` | 列表/页面空数据占位（见 `EmptyState/AGENTS.md`） |
| `FilterBar/` | 搜索与筛选工具栏（见 `FilterBar/AGENTS.md`） |
| `Layout/` | 应用外壳与底部导航（见 `Layout/AGENTS.md`） |
| `WashBatchCard/` | 清洗批次摘要卡片（见 `WashBatchCard/AGENTS.md`） |

## For AI Agents

### Working In This Directory

- 保持组件无路由感知（路由由页面处理）；需要跳转时通过 props 传入回调或 `Link` 由父级注入。
- 样式使用 CSS 变量（见 `src/styles/variables.css`），避免硬编码与首页不一致的颜色。

### Testing Requirements

- 变更后在实际使用该组件的页面手工走查（尚无组件测试）。

### Common Patterns

- 默认导出单个组件；Props 类型可在同文件顶部定义。

## Dependencies

### Internal

- 可能依赖 `src/types`、`src/utils`、`src/hooks`（仅当组件需要轻量逻辑时慎用 Hook）。

### External

- 仅使用项目已依赖的 React API；不擅自添加 UI 库。

<!-- MANUAL: -->
