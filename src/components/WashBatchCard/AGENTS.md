<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# WashBatchCard

## Purpose

展示单次清洗批次的摘要信息（日期、件数、备注等），用于清洗列表或首页最近记录区域。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 卡片组件 |
| `index.css` | 样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 字段与 `washService` / 类型定义保持一致。

### Testing Requirements

- 在清洗列表与引用该卡片的页面复查展示与点击行为。

### Common Patterns

- 时间展示优先使用 `src/utils/dateUtils.ts` 的约定格式。

## Dependencies

### Internal

- `src/types`（清洗批次相关类型）

### External

- `react`

<!-- MANUAL: -->
