<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# Stats

## Purpose

数据统计看板：聚合衣物、清洗、穿搭等指标的图表或卡片展示（以当前实现为准）。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 统计查询与展示 |
| `index.css` | 看板样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 聚合查询注意 Supabase 侧性能与行数；必要时使用服务端聚合或限制时间范围。
- 路由：`/stats`。

### Testing Requirements

- 空数据与大数据量下的渲染与性能体感。

### Common Patterns

- 数字格式化与用户可见单位一致。

## Dependencies

### Internal

- 各 `src/services/*` 只读查询、`src/utils/dateUtils.ts`

### External

- `react-router-dom`

<!-- MANUAL: -->
