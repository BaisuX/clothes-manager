<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# Layout

## Purpose

应用外壳：为主内容区提供布局与底部 Tab 导航，包裹 `App.tsx` 中的子路由（`Outlet`）。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 布局结构与导航 |
| `index.css` | 布局与 Tab 样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 新增主导航入口时同步更新 Tab 配置与路由路径。
- 避免在此发起重型数据请求；数据由各页面负责。

### Testing Requirements

- 逐 Tab 切换确保当前路由高亮与内容一致。

### Common Patterns

- 使用 `react-router-dom` 的 `NavLink` 或等价方式表示激活态。

## Dependencies

### Internal

- `src/styles/variables.css` 的设计令牌

### External

- `react-router-dom`

<!-- MANUAL: -->
