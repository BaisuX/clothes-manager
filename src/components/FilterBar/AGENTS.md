<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# FilterBar

## Purpose

衣物或列表页的搜索框与筛选控件条，将关键字与筛选条件通过回调交给父级驱动数据查询。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 筛选栏交互 |
| `index.css` | 样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 受控组件模式：父级持有筛选 state，与子页面数据请求同步。

### Testing Requirements

- 在衣物列表页验证搜索与筛选组合。

### Common Patterns

- 防抖搜索若在父级实现，此处仅触发 `onChange`。

## Dependencies

### Internal

- 可能依赖字典选项类型（由页面传入选项列表更安全）

### External

- `react`

<!-- MANUAL: -->
