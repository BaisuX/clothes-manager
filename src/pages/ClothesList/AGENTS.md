<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# ClothesList

## Purpose

衣物列表页：支持搜索与筛选，展示 `ClothCard` 列表，导航到新建、详情与编辑。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 列表页逻辑与 `FilterBar` 组合 |
| `index.css` | 列表页样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 数据通过 `useClothes`（或当前实现）加载；筛选参数变更需触发重新查询。
- 路由：`/clothes`、`/clothes/new`、`/clothes/:id`、`/clothes/:id/edit`。

### Testing Requirements

- 空列表、有数据、筛选无结果三种状态。

### Common Patterns

- 与 `FilterBar`、`EmptyState` 协作。

## Dependencies

### Internal

- `src/hooks/useClothes.ts`、`src/components/FilterBar`、`src/components/ClothCard`、`src/types`

### External

- `react-router-dom`

<!-- MANUAL: -->
