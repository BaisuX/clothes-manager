<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# pages

## Purpose

按路由划分的页面容器：每个目录对应 `App.tsx` 中的一条或多条路径，负责组合 Hooks、服务调用与布局内的主内容。样式与页面逻辑共置于同名 `index.css` / `index.tsx`。

## Key Files

_无根级单文件。_

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `Home/` | 首页：天气、统计入口、快捷操作、最近记录（见 `Home/AGENTS.md`） |
| `ClothesList/` | 衣物列表与筛选（见 `ClothesList/AGENTS.md`） |
| `ClothesDetail/` | 单件衣物详情与清洗时间线（见 `ClothesDetail/AGENTS.md`） |
| `ClothesForm/` | 新建/编辑衣物（见 `ClothesForm/AGENTS.md`） |
| `WashList/` | 清洗记录列表（见 `WashList/AGENTS.md`） |
| `WashForm/` | 新建清洗批次（见 `WashForm/AGENTS.md`） |
| `Stats/` | 数据统计看板（见 `Stats/AGENTS.md`） |
| `Settings/` | 设置与字典管理（见 `Settings/AGENTS.md`） |
| `Migrate/` | 图片或数据迁移工具页（见 `Migrate/AGENTS.md`） |
| `Outfits/` | 穿搭主页：天气、推荐、记录列表（见 `Outfits/AGENTS.md`） |
| `OutfitForm/` | 新建/编辑穿搭记录（见 `OutfitForm/AGENTS.md`） |
| `OutfitSets/` | 搭配套装列表（见 `OutfitSets/AGENTS.md`） |
| `OutfitSetForm/` | 新建/编辑搭配套装（见 `OutfitSetForm/AGENTS.md`） |
| `OutfitCalendar/` | 穿搭日历视图（见 `OutfitCalendar/AGENTS.md`） |
| `Mine/` | 「我的」或个人中心类页面（见 `Mine/AGENTS.md`） |

## For AI Agents

### Working In This Directory

- 路由路径以 `App.tsx` 为准；新增页面先加路由再实现目录。
- 页面可从 `contexts` 取字典/天气；列表与表单优先用已有 Hooks。

### Testing Requirements

- 每条路由至少手动打开一次；表单页提交与返回列表验证。

### Common Patterns

- 列表 → 详情 → 编辑 的 ID 参数与 `react-router-dom` 的 `useParams` 保持一致。

## Dependencies

### Internal

- `src/components/`、`src/hooks/`、`src/services/`、`src/types/`、`src/utils/`

### External

- `react-router-dom`

<!-- MANUAL: -->
