<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# OutfitForm

## Purpose

新建或编辑单条穿搭记录：选择衣物、日期、场景等并保存。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 表单与提交 |
| `index.css` | 表单样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 与 `Outfits` 列表及 `OutfitCalendar` 数据模型一致；注意路由参数 `id`。
- 路由：`/outfits/new`、`/outfits/:id/edit`。

### Testing Requirements

- 新建后列表可见；编辑后详情与日历一致。

### Common Patterns

- 多选衣物时验证至少一件。

## Dependencies

### Internal

- `src/hooks/useOutfit.ts`、`src/services/outfitService.ts`、`src/types`

### External

- `react-router-dom`

<!-- MANUAL: -->
