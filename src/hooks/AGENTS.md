<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# hooks

## Purpose

封装衣物、清洗、穿搭记录与搭配套装等数据的加载、变更与派生状态，对页面提供稳定的异步语义（加载中/错误/重试由调用方与现有模式配合）。

## Key Files

| File | Description |
|------|-------------|
| `useClothes.ts` | 衣物列表与单条等衣物相关数据逻辑 |
| `useWash.ts` | 清洗批次相关数据逻辑 |
| `useOutfit.ts` | 穿搭记录相关数据逻辑 |
| `useOutfitSet.ts` | 搭配套装相关数据逻辑 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- Hook 内调用 `src/services/*`，不写 UI；返回数据与简单 setter/刷新函数即可。
- 新增 Hook 时命名 `useXxx`，并与对应 Service、类型对齐。

### Testing Requirements

- 变更后在依赖该 Hook 的页面完整走查相关流程。

### Common Patterns

- 与 Supabase 错误对象打交道时，让页面层决定提示文案。

## Dependencies

### Internal

- `src/services/`、`src/types/`

### External

- `react`

<!-- MANUAL: -->
