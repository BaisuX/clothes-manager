<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# contexts

## Purpose

全局 Context：字典数据与天气数据，供首页、穿搭、设置等页面共享，避免重复请求与 props 钻取。

## Key Files

| File | Description |
|------|-------------|
| `DictionaryContext.tsx` | 字典项加载与更新，对接 `dictionaryService` |
| `WeatherContext.tsx` | 天气与定位相关状态，对接 `weatherService` |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 在 `main.tsx` 或上层确认 Provider 包裹范围；新增 Consumer 时检查是否会导致不必要的整树重渲染。
- 字典或天气 API 变更时同步更新对应 Service 与类型。

### Testing Requirements

- 修改后在首页、穿搭、设置等相关页面验证加载与错误状态。

### Common Patterns

- Context 默认值仅供类型安全；实际数据由 Provider 注入。

## Dependencies

### Internal

- `src/services/dictionaryService.ts`、`src/services/weatherService.ts`、`src/types/`

### External

- `react`（Context API）

<!-- MANUAL: -->
