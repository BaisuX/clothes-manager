<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# Home

## Purpose

应用首页：展示天气卡片、关键统计、快捷入口与最近动态，引导用户进入衣物、清洗、穿搭等模块。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 首页布局与数据组合 |
| `index.css` | 首页样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 依赖 `WeatherContext` / `DictionaryContext` 时确认 Provider 已包裹。
- 新增模块入口时保持移动端单列与触控友好尺寸。

### Testing Requirements

- 冷启动与已有数据两种情况下检查首屏与加载状态。

### Common Patterns

- 快捷链接路径与 `App.tsx` 路由一致。

## Dependencies

### Internal

- `src/contexts/`、`src/hooks/`、`src/components/`、`src/utils/`

### External

- `react-router-dom`

<!-- MANUAL: -->
