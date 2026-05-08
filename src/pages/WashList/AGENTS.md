<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# WashList

## Purpose

清洗记录列表：展示历史批次（如 `WashBatchCard`），入口前往新建清洗批次。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 列表加载与展示 |
| `index.css` | 列表样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 数据来自 `useWash` 与 `washService`；注意按时间排序需求。

### Testing Requirements

- 无批次、多批次、下拉刷新（若有）行为。

### Common Patterns

- 路由：`/wash`、`/wash/new`。

## Dependencies

### Internal

- `src/hooks/useWash.ts`、`src/components/WashBatchCard`、`src/types`

### External

- `react-router-dom`

<!-- MANUAL: -->
