<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# OutfitSetForm

## Purpose

新建或编辑搭配套装：维护套装名称、包含衣物等。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 套装表单 |
| `index.css` | 样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 新建与编辑复用组件时正确区分初始加载与 `id` 参数。
- 路由：`/outfit-sets/new`、`/outfit-sets/:id/edit`。

### Testing Requirements

- 保存后 `OutfitSets` 列表更新；名称重复策略（若有）。

### Common Patterns

- 选择衣物 UI 可与衣物列表数据源复用简化版。

## Dependencies

### Internal

- `src/hooks/useOutfitSet.ts`、`src/services/outfitService.ts`、`src/types`

### External

- `react-router-dom`

<!-- MANUAL: -->
