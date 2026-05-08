<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# styles

## Purpose

全局样式：`variables.css` 定义设计令牌（含主色 `#5B8C5A`），`global.css` 提供基础重置与全局规则，供 `main.tsx` 引入。

## Key Files

| File | Description |
|------|-------------|
| `variables.css` | CSS 自定义属性（颜色、间距、字体等） |
| `global.css` | 全局元素样式与布局基础 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 新增主题色或间距优先加变量，再在组件 CSS 中引用 `var(--...)`。
- 保持移动端最大宽度等约束与 README/设计一致（约 430px）。

### Testing Requirements

- 视觉变更后在窄屏视口下抽查主要页面。

### Common Patterns

- 组件级样式放在各组件目录 `index.css`，避免在 global 堆积页面特异规则。

## Dependencies

### Internal

- 被 `src/main.tsx` 引入。

### External

- 无

<!-- MANUAL: -->
