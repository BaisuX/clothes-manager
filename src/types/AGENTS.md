<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# types

## Purpose

集中存放应用 TypeScript 类型：实体、枚举、表单 DTO 与 API 形状，供 services、hooks、pages 共用，避免重复定义。

## Key Files

| File | Description |
|------|-------------|
| `index.ts` | 全部导出类型与接口定义 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 联合类型使用 `type`；对象形状使用 `interface`（与仓库惯例一致）。
- 数据库字段变更时在此更新并全局搜索引用处。
- 避免 `any`；必要时用 `unknown` 收窄。

### Testing Requirements

- `npm run build` 即可覆盖类型检查。

### Common Patterns

- 与 Supabase 行类型映射时保持命名与 `docs/supabase.md` 表字段可读对齐。

## Dependencies

### Internal

- 被全项目引用；不反向依赖 `services` 或 `pages`。

### External

- 无

<!-- MANUAL: -->
