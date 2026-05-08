<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# OutfitSets

## Purpose

搭配套装列表：管理 Named 套装（多件衣服组合），进入新建/编辑套装表单。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 套装列表 |
| `index.css` | 样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 路由：`/outfit-sets`、`/outfit-sets/new`、`/outfit-sets/:id/edit`。
- 数据通过 `useOutfitSet` 与 `outfitService`。

### Testing Requirements

- 空列表与多项列表；删除或编辑回退路径。

### Common Patterns

- 套装与单条穿搭记录概念区分清楚，避免混用 ID。

## Dependencies

### Internal

- `src/hooks/useOutfitSet.ts`、`src/services/outfitService.ts`、`src/types`

### External

- `react-router-dom`

<!-- MANUAL: -->
