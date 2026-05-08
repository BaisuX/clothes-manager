<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# src

## Purpose

应用源码根：Vite 入口、路由、页面、可复用组件、服务层（Supabase）、全局 Context、Hooks、工具与类型。无测试目录时以 `npm run lint` / `npm run build` 为质量门槛。

## Key Files

| File | Description |
|------|-------------|
| `main.tsx` | React 根挂载与全局 CSS 引入 |
| `App.tsx` | `BrowserRouter` 与所有业务路由定义 |
| `vite-env.d.ts` | Vite 客户端类型引用 |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `components/` | 可复用 UI（见 `components/AGENTS.md`） |
| `contexts/` | 全局 React Context（见 `contexts/AGENTS.md`） |
| `hooks/` | 数据与业务 Hooks（见 `hooks/AGENTS.md`） |
| `pages/` | 路由页面，每页一目录（见 `pages/AGENTS.md`） |
| `services/` | Supabase 与业务 API（见 `services/AGENTS.md`） |
| `styles/` | 全局与变量样式（见 `styles/AGENTS.md`） |
| `types/` | 集中类型定义（见 `types/AGENTS.md`） |
| `utils/` | 纯函数工具与常量（见 `utils/AGENTS.md`） |

## For AI Agents

### Working In This Directory

- 新路由在 `App.tsx` 注册，并放在 `Layout` 子路由下（与现有页面一致）。
- 改数据模型时同步 `types/index.ts`、相关 `*Service.ts` 与受影响的页面/Hook。
- 页面与组件目录使用 PascalCase，每目录 `index.tsx` + `index.css`。

### Testing Requirements

- 修改后执行 `npm run lint` 与 `npm run build`。

### Common Patterns

- 服务层不持有 React 状态；页面/Hook 组合服务与 UI。
- 图片与存储逻辑集中在 `imageService` 等，避免在组件内散落 Storage 细节。

## Dependencies

### Internal

- 依赖关系按：types ← services ← hooks/pages/components。

### External

- 同根目录 `AGENTS.md` 中列出的 React、Router、Supabase 等。

<!-- MANUAL: -->
