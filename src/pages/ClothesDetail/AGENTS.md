<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# ClothesDetail

## Purpose

单件衣物详情：展示属性、图片与清洗历史时间线等，并提供编辑入口。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 详情页与路由参数 `id` |
| `index.css` | 详情页样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 使用 `useParams` 读取 `id`；无效或不存在时友好提示并返回列表。
- 清洗历史与 `washService` / 衣物关联查询一致。

### Testing Requirements

- 正确 id、错误 id、删除后返回等边界。

### Common Patterns

- 图片 URL 来自 `imageService` / Storage 约定。

## Dependencies

### Internal

- `src/services/clothesService.ts`、`src/hooks/useClothes.ts` 或等价、`src/types`

### External

- `react-router-dom`

<!-- MANUAL: -->
