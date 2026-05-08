<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# Outfits

## Purpose

穿搭模块主页：结合天气与推荐展示穿搭记录列表，入口进入新建/编辑穿搭。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 穿搭主页逻辑与列表 |
| `index.css` | 页面样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 使用 `WeatherContext` 与 `src/utils/recommendations.ts` 时理解推荐仅为辅助，需可解释。
- 路由：`/outfits`、`/outfits/new`、`/outfits/:id/edit`。

### Testing Requirements

- 无记录、有记录、天气不可用降级展示。

### Common Patterns

- 与 `useOutfit`、`outfitService` 对齐字段。

## Dependencies

### Internal

- `src/hooks/useOutfit.ts`、`src/contexts/WeatherContext.tsx`、`src/services/outfitService.ts`、`src/utils/recommendations.ts`

### External

- `react-router-dom`

<!-- MANUAL: -->
