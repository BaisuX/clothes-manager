import { StrictMode, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'

function MissingSupabaseConfig(): ReactElement {
  return (
    <div
      style={{
        boxSizing: 'border-box',
        minHeight: '100vh',
        padding: '1.5rem',
        maxWidth: 430,
        margin: '0 auto',
        fontFamily: 'system-ui, sans-serif',
        lineHeight: 1.5,
        color: 'var(--color-text)',
        background: 'var(--color-bg)',
      }}
    >
      <h1 style={{ fontSize: '1.25rem', margin: '0 0 0.75rem', color: 'var(--color-primary-dark)' }}>
        缺少 Supabase 配置
      </h1>
      <p style={{ margin: '0 0 1rem' }}>
        未检测到环境变量 <code>VITE_SUPABASE_URL</code> 或 <code>VITE_SUPABASE_ANON_KEY</code>
        ，应用无法连接数据库，因此无法继续加载。
      </p>
      <ol style={{ margin: '0 0 1rem', paddingLeft: '1.25rem' }}>
        <li style={{ marginBottom: '0.5rem' }}>
          在项目根目录复制 <code>.env.example</code> 为 <code>.env</code>
        </li>
        <li style={{ marginBottom: '0.5rem' }}>
          填入你在 Supabase 控制台的项目 URL 与 anon（公开）密钥
        </li>
        <li>保存后<strong>重启</strong>开发服务器（Vite 只在启动时读取 <code>.env</code>）</li>
      </ol>
      <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
        详情见仓库内 <code>docs/supabase.md</code>。
      </p>
    </div>
  )
}

const rootEl = document.getElementById('root')
if (!rootEl) {
  throw new Error('Root element #root not found')
}

const rawUrl = import.meta.env.VITE_SUPABASE_URL
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const url = rawUrl?.trim()
const key = rawKey?.trim()
const configured = Boolean(url && key)

// Dev-only diagnostics when env injection is misconfigured.
if (import.meta.env.DEV) {
  console.info('[env] VITE_SUPABASE_URL raw:', typeof rawUrl, JSON.stringify(rawUrl))
  console.info('[env] VITE_SUPABASE_ANON_KEY raw:', typeof rawKey, rawKey ? `len=${rawKey.length}` : JSON.stringify(rawKey))
  console.info('[env] configured:', configured)
}

if (!configured) {
  createRoot(rootEl).render(
    <StrictMode>
      <MissingSupabaseConfig />
    </StrictMode>,
  )
} else {
  import('./bootstrap')
    .then(({ mountApp }) => mountApp(rootEl))
    .catch(() => {
      createRoot(rootEl).render(
        <StrictMode>
          <MissingSupabaseConfig />
        </StrictMode>,
      )
    })
}
