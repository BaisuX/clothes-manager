<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# superpowers

## Purpose

归档使用 Superpowers 工作流产出的设计与计划类 Markdown，便于追溯重大功能（如图片存储迁移、未洗提醒、整体 V2 设计等）的决策背景。

## Key Files

_本目录根下无独立说明文件；内容主要在 `plans/`。_

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `plans/` | 按日期的设计/计划文档（见 `plans/AGENTS.md`） |

## For AI Agents

### Working In This Directory

- 新增计划文件时保持命名可读（如 `YYYY-MM-DD-topic.md`），并在正文标明状态（草案/已定稿/已废弃）。
- 实施代码时不要假设计划文档与当前代码一致；以仓库代码与 `docs/supabase.md` 为准交叉验证。

### Testing Requirements

- 不适用。

### Common Patterns

- 与 PRD 或 `docs/supabase.md` 冲突时，先确认是否已执行迁移再更新文档。

## Dependencies

### Internal

- `docs/PRD.md`、`docs/supabase.md`

### External

- 无

<!-- MANUAL: -->
