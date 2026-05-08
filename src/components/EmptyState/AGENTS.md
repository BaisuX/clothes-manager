<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# EmptyState

## Purpose

列表或区块无数据时的占位 UI，可含简短说明与引导操作（如去添加）。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 空状态组件 |
| `index.css` | 样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 文案保持简短；操作按钮通过 props 自定义。

### Testing Requirements

- 在无数据的列表页确认显示正常。

### Common Patterns

- 与 `FilterBar` 组合时避免重复提示「无结果」与「无数据」冲突。

## Dependencies

### Internal

- 无强耦合

### External

- `react`

<!-- MANUAL: -->
