# 环境变量配置改造设计文档

## 概述

改造应用的环境变量处理方式，使构建产物不包含 `.env` 信息，用户需要手动配置 Supabase 连接信息。

## 目标

1. **生产环境**：构建产物不包含 `.env` 信息
2. **开发环境**：保留 `.env` 支持，但允许手动配置
3. **用户体验**：未配置时自动跳转到配置页面

## 架构设计

### 1. Vite 配置修改 (`vite.config.ts`)

使用 `define` 配置，在生产构建时将环境变量替换为空字符串：

```typescript
define: {
  'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(''),
  'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(''),
}
```

### 2. Supabase 服务修改 (`src/services/supabase.ts`)

修改 `getSupabaseConfig()` 函数：

```typescript
export function getSupabaseConfig(): { url: string; anonKey: string } {
  const localStorageUrl = localStorage.getItem(STORAGE_URL_KEY)
  const localStorageKey = localStorage.getItem(STORAGE_KEY_KEY)
  
  // 如果 localStorage 有配置，优先使用
  if (localStorageUrl && localStorageKey) {
    return { url: localStorageUrl, anonKey: localStorageKey }
  }
  
  // 开发环境：尝试使用环境变量
  if (import.meta.env.DEV) {
    const envUrl = import.meta.env.VITE_SUPABASE_URL
    const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY
    if (envUrl && envKey) {
      return { url: envUrl, anonKey: envKey }
    }
  }
  
  // 都没有配置，返回空
  return { url: '', anonKey: '' }
}
```

### 3. 路由守卫 (`App.tsx`)

添加 `RequireConfig` 组件：

```typescript
function RequireConfig({ children }: { children: React.ReactNode }) {
  const hasConfig = hasSupabaseConfig()
  
  if (!hasConfig) {
    return <Navigate to="/supabase-config" replace />
  }
  
  return <>{children}</>
}
```

### 4. 配置页面增强

- 移除"重置默认"按钮
- 添加配置验证
- 添加连接测试功能

## 数据流

```
应用启动
    ↓
检查 localStorage 是否有配置
    ↓
[开发环境] 检查 .env 是否有配置
    ↓
都没有配置 → 重定向到 /supabase-config
    ↓
用户输入 URL 和 Key
    ↓
保存到 localStorage
    ↓
刷新页面，正常加载
```

## 环境变量处理

| 环境 | .env 文件 | localStorage | 行为 |
|------|-----------|--------------|------|
| 开发 | ✓ | ✓ | 优先 localStorage |
| 开发 | ✓ | ✗ | 使用 .env |
| 开发 | ✗ | ✗ | 要求手动配置 |
| 生产 | N/A | ✓ | 使用 localStorage |
| 生产 | N/A | ✗ | 要求手动配置 |

## 错误处理

1. **配置验证**：检查 URL 和 Key 格式
2. **连接测试**：保存前测试 Supabase 连接
3. **错误提示**：输入框下方显示红色提示

## 需要修改的文件

1. `vite.config.ts` - 修改构建配置
2. `src/services/supabase.ts` - 修改配置读取逻辑
3. `src/App.tsx` - 添加路由守卫
4. `src/pages/SupabaseConfig/index.tsx` - 增强配置页面
