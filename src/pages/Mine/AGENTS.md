<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# Mine

## Purpose

「我的」或个人中心类页面：展示账户相关入口、偏好或关于信息（以当前实现为准）。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 页面内容与导航项 |
| `index.css` | 样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 路由：`/mine`；新增子入口时保持与全站导航一致。
- 若涉及导出，衔接 `exportService`。

### Testing Requirements

- 各入口链接可达；无登录场景下的占位说明（若适用）。

### Common Patterns

- 轻量页面，避免重复其他设置页内容 unless 产品明确需要。

## Dependencies

### Internal

- `src/services/exportService.ts`、`src/services/settingsService.ts`（若展示设置摘要）

### External

- `react-router-dom`

<!-- MANUAL: -->
