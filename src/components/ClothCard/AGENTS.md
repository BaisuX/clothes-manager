<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# ClothCard

## Purpose

在列表与网格中展示单件衣物的缩略信息（名称、标签、状态等），通常可点击进入详情。

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | 卡片组件与交互 |
| `index.css` | 卡片布局与样式 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- Props 保持精简；跳转由父级传入 `to` 或 `onClick`。

### Testing Requirements

- 在衣物列表页验证点击与展示字段。

### Common Patterns

- 图片懒加载或占位与 `imageService` 返回 URL 一致。

## Dependencies

### Internal

- `src/types`（衣物实体类型）

### External

- `react`、`react-router-dom`（若内部使用 `Link`）

<!-- MANUAL: -->
