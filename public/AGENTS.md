<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# public

## Purpose

构建时按原样复制到输出根目录的静态资源，供 `index.html` 与浏览器直接访问（如图标）。

## Key Files

| File | Description |
|------|-------------|
| `favicon.svg` | 站点 SVG 图标 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 新增静态资源时优先放此处而非 `src/assets`，除非需要经 Vite 管道处理。
- 引用路径使用绝对路径前缀 `/`（如 `/favicon.svg`）。

### Testing Requirements

- `npm run build` 后检查 `dist/` 是否包含新文件。

### Common Patterns

- 图标使用 SVG 便于缩放；注意体积与可访问性（若未来扩展）。

## Dependencies

### Internal

- `index.html` 可能引用其中文件。

### External

- 无

<!-- MANUAL: -->
