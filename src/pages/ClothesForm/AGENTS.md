<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# ClothesForm

## Purpose

新建或编辑衣物表单：复用同一路由组件处理 `/clothes/new` 与 `/clothes/:id/edit`，提交后回到列表或详情。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 表单字段、校验与提交 |
| `index.css` | 表单样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 通过是否存在路由参数区分新建与编辑；初始值从服务加载。
- 校验使用 `src/utils/validators.ts` 中的约定。

### Testing Requirements

- 必填项、图片上传、编辑后再次打开数据一致。

### Common Patterns

- 图片选择与压缩上传走 `imageService`。

## Dependencies

### Internal

- `src/services/clothesService.ts`、`src/services/imageService.ts`、`src/utils/validators.ts`、`src/types`

### External

- `react-router-dom`

<!-- MANUAL: -->
