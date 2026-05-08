<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# clothes-manager

## Purpose

基于 React 与 Supabase 的个人衣物管理 H5 应用：衣物档案、清洗批次、穿搭记录与套装、统计与设置。数据使用 PostgreSQL 与 Supabase Storage（图片）。界面为纯 CSS + CSS 变量，移动端优先（约最大宽度 430px），主色 `#5B8C5A`。状态以自定义 Hooks 与 Supabase 查询为主，辅以字典与天气 Context。

## Key Files

| File | Description |
|------|-------------|
| `package.json` | 依赖与 npm 脚本 |
| `vite.config.ts` | Vite 构建与插件配置 |
| `tsconfig.json` | TypeScript 根配置 |
| `tsconfig.app.json` | 应用源码 TS 配置 |
| `tsconfig.node.json` | Node/Vite 配置脚本的 TS 配置 |
| `eslint.config.js` | ESLint 扁平配置 |
| `index.html` | HTML 入口 |
| `.env.example` | 环境变量示例（勿提交真实密钥） |
| `README.md` | 项目说明、结构与路线图 |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `docs/` | PRD、Supabase 说明与设计备忘（见 `docs/AGENTS.md`） |
| `public/` | 构建时复制的静态资源（见 `public/AGENTS.md`） |
| `src/` | 应用源码（见 `src/AGENTS.md`） |

## For AI Agents

### Working In This Directory

- 修改依赖或构建配置后，用 `npm run build` 验证类型与打包。
- 不要覆盖用户 `.env`；Secrets 仅通过环境变量注入。
- 新功能或较大行为变更：先澄清需求与边界；多文件改动前先拟定步骤清单。
- 代码风格遵循仓库惯例：`src/` 内组件与页面目录 PascalCase，每个目录 `index.tsx` + `index.css`。

### Testing Requirements

- **Tech**: React 19, TypeScript 6, Vite 8, react-router-dom v7
- **Storage**: Supabase PostgreSQL (production), via `src/services/supabase.ts`
- **Style**: Pure CSS + CSS Variables, mobile-first (max 430px), sage green `#5B8C5A` primary
- **State**: Custom React hooks (`src/hooks/`) + Supabase direct queries
- **Status**: V1.0-V1.4 complete (see README.md for roadmap)
- 宣称完成前运行 `npm run lint` 与 `npm run build`。
- 仓库尚未配置单元/E2E 测试框架；若要引入测试框架需与用户确认。

### Common Patterns

- **路由**：`src/App.tsx` 中集中声明，`Layout` 包裹主路由。
- **数据**：`src/services/supabase.ts` 初始化客户端；业务 API 在 `*Service.ts`。
- **类型**：集中在 `src/types/index.ts`；联合类型用 `type`，对象用 `interface`。
- **导入顺序**：React → 第三方 → 项目 services/hooks → components → styles。

## Dependencies

### Internal

- 全部业务代码位于 `src/`（见 `src/AGENTS.md`）。

### External

| Package | Role |
|---------|------|
| `react` / `react-dom` | UI（React 19） |
| `react-router-dom` | 路由（v7 API） |
| `@supabase/supabase-js` | 数据库与 Storage |

<!-- MANUAL: 以下为历史 AGENTS 备忘，可随项目演进编辑 -->

### Conventions（摘录）

- **Components**：`src/components/<Name>/index.tsx` + `index.css`
- **Pages**：`src/pages/<Name>/index.tsx` + `index.css`
- **Services**：`src/services/<name>Service.ts`，函数而非类
- **Hooks**：`src/hooks/use<Name>.ts`
- **Constants**：`src/utils/constants.ts`
- **全局样式变量**：`src/styles/variables.css`
- 避免无必要的 `any`；除非解释非显而易见的设计，否则不写注释。

### Suggested workflow skills

- 新功能 / 增强：brainstorming → writing-plans  
- 缺陷：systematic-debugging  
- 宣称完成前：verification-before-completion，并执行 `npm run lint`、`npm run build`

### Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | 开发服务器（默认常见端口见 Vite 输出，README 写为 http://localhost:3000） |
| `npm run build` | `tsc -b` + Vite 生产构建 |
| `npm run lint` | ESLint |
| `npm run preview` | 预览生产构建 |
