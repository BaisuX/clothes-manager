<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# Settings

## Purpose

设置页：字典项维护、偏好或持久化配置（与 `dictionaryService`、`settingsService` 配合）。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 设置表单与保存逻辑 |
| `index.css` | 设置页样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 字典变更后需刷新 `DictionaryContext` 或提供重新拉取机制。
- 路由：`/settings`。

### Testing Requirements

- 保存成功、校验失败、并发修改提示。

### Common Patterns

- 与首页/穿搭共享字典选项时保持 slug 或 ID 稳定。

## Dependencies

### Internal

- `src/services/dictionaryService.ts`、`src/services/settingsService.ts`、`src/contexts/DictionaryContext.tsx`

### External

- `react-router-dom`

<!-- MANUAL: -->
