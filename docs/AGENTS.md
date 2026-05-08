<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# docs

## Purpose

存放产品与技术文档：PRD、Supabase 建表与配置说明，以及 superpowers 流程下的设计/计划草稿，供人类与 AI 对齐需求与数据模型。

## Key Files

| File | Description |
|------|-------------|
| `PRD.md` | 产品需求文档 |
| `UI_DESIGN_SYSTEM.md` | UI 设计规范（色彩、排版、组件与关键页面布局说明） |
| `supabase.md` | Supabase 配置、表结构与相关说明 |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `superpowers/` | 设计草案与实施计划归档（见 `superpowers/AGENTS.md`） |

## For AI Agents

### Working In This Directory

- 修改 schema 或业务规则时，同步检查 `supabase.md` 与 `src/types/index.ts`、各 `*Service.ts` 是否一致。
- `superpowers/plans/` 内为过程性文档，引用时注明日期与版本语境。

### Testing Requirements

- 文档变更无需单独测试；若文档描述数据库迁移，需在 Supabase 侧验证后再合并实现。

### Common Patterns

- 长文设计用 Markdown 标题分层；与代码不一致处以代码与迁移脚本为准，并更新文档。

## Dependencies

### Internal

- 实现对应功能时对照 `src/services/`、`src/types/`。

### External

- 无；纯 Markdown。

<!-- MANUAL: -->
