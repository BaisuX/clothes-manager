<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-05 | Updated: 2026-05-05 -->

# utils

## Purpose

纯函数与共享常量：日期格式化、ID 生成、表单校验、穿搭推荐逻辑、应用常量等，无 React 与副作用（常量模块除外仅导出数据）。

## Key Files

| File | Description |
|------|-------------|
| `constants.ts` | 枚举与默认常量 |
| `dateUtils.ts` | 日期解析、格式化与区间辅助 |
| `id.ts` | UUID 等标识生成 |
| `validators.ts` | 表单或字段校验函数 |
| `recommendations.ts` | 穿搭推荐相关算法或规则 |

## Subdirectories

_无_

## For AI Agents

### Working In This Directory

- 保持函数无副作用、便于单测（未来若加测试）。
- 常量与魔法字符串优先集中在此，避免页面内散落。

### Testing Requirements

- 变更推荐或日期逻辑后，在穿搭与首页等相关流程手工验证边界情况。

### Common Patterns

- 不 import `services`；上层调用链由 Hook/页面承担。

## Dependencies

### Internal

- 可能依赖 `src/types` 中的纯类型。

### External

- 无专用运行时依赖（以 `package.json` 为准）。

<!-- MANUAL: -->
