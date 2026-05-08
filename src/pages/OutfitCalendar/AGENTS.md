<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# OutfitCalendar

## Purpose

穿搭日历视图：按日期展示穿搭记录，便于回顾与快速跳转。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 日历布局与数据映射 |
| `index.css` | 日历样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 日期边界与时区与 `dateUtils` 一致；大量记录时考虑按月加载。
- 路由：`/outfit-calendar`。

### Testing Requirements

- 跨月切换、无记录日、有多条记录日。

### Common Patterns

- 点击某日跳转详情或 `OutfitForm`（以当前实现为准）。

## Dependencies

### Internal

- `src/hooks/useOutfit.ts`、`src/utils/dateUtils.ts`、`src/services/outfitService.ts`

### External

- `react-router-dom`

<!-- MANUAL: -->
