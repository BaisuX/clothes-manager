<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# Migrate

## Purpose

数据或图片迁移工具页：用于批量处理历史图片转入 Supabase Storage 等维护任务（具体步骤见页面实现与 `docs/superpowers/plans` 相关文档）。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 迁移流程 UI 与调用 |
| `index.css` | 页面样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 危险操作需二次确认与明确进度/日志；避免在生产误触（可考虑环境开关）。
- 路由：`/migrate`。

### Testing Requirements

- 小样本试运行后再大批量；失败重试与幂等性。

### Common Patterns

- 与 `imageService`、存储桶配置强相关；变更时对照 `docs/supabase.md`。

## Dependencies

### Internal

- `src/services/imageService.ts`、`src/services/db.ts` 或专用迁移逻辑

### External

- `react-router-dom`

<!-- MANUAL: -->
