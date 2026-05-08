<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# services

## Purpose

数据与外部能力封装：Supabase 客户端、数据库访问封装、各业务域 CRUD、字典、天气、图片压缩与 Storage、导出与设置持久化。全部为导出函数，非类单例。

## Key Files

| File | Description |
|------|-------------|
| `supabase.ts` | 创建并导出 Supabase 客户端（环境变量） |
| `db.ts` | 对 Supabase Client 的薄封装或通用查询辅助 |
| `clothesService.ts` | 衣物 CRUD 与相关查询 |
| `washService.ts` | 清洗批次 CRUD |
| `dictionaryService.ts` | 字典数据读写 |
| `outfitService.ts` | 穿搭记录与套装相关持久化 |
| `weatherService.ts` | 天气数据（wttr.in 等与定位逻辑） |
| `imageService.ts` | 图片压缩与 Storage 上传/删除 |
| `exportService.ts` | 数据导出相关 |
| `settingsService.ts` | 用户/应用设置持久化 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 所有敏感配置从环境变量读取，不在代码中硬编码 URL 密钥。
- 改表或字段时同步 `docs/supabase.md` 与 `src/types/index.ts`。
- 保持函数纯副作用边界清晰：网络与 Storage 失败向上抛出或返回 Result，由 Hook/页面处理。

### Testing Requirements

- 连接真实 Supabase 时在开发环境验证；留意 RLS 策略与匿名/登录角色。

### Common Patterns

- 文件命名 `camelCase` + `Service` 后缀（项目惯例）。

## Dependencies

### Internal

- `src/types/index.ts`

### External

- `@supabase/supabase-js`；天气等可能依赖外部 HTTP API。

<!-- MANUAL: -->
