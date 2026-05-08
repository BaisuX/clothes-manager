<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# WashForm

## Purpose

创建新的清洗批次：选择参与衣物、日期与备注等，保存后返回清洗列表或更新首页最近记录。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 表单与提交流程 |
| `index.css` | 表单样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 批量关联衣物时校验 ID 有效性与业务规则（如未洗衣物逻辑若存在则对照实现）。

### Testing Requirements

- 提交成功、失败重试、返回取消。

### Common Patterns

- 与 `clothesService` / `washService` 协同更新衣物状态字段（若业务需要）。

## Dependencies

### Internal

- `src/services/washService.ts`、`src/hooks/useWash.ts`、`src/hooks/useClothes.ts`（选题）、`src/types`

### External

- `react-router-dom`

<!-- MANUAL: -->
