import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSupabaseConfig, setSupabaseConfig, clearSupabaseConfig } from '../../services/supabase'
import './index.css'

export default function SupabaseConfigPage() {
  const navigate = useNavigate()
  const current = getSupabaseConfig()
  const [url, setUrl] = useState(current.url)
  const [anonKey, setAnonKey] = useState(current.anonKey)
  const [message, setMessage] = useState('')

  const handleSave = () => {
    if (!url.trim() || !anonKey.trim()) {
      setMessage('URL 和 Key 不能为空')
      setTimeout(() => setMessage(''), 3000)
      return
    }
    setSupabaseConfig(url.trim(), anonKey.trim())
    setMessage('保存成功，即将刷新页面')
    setTimeout(() => {
      window.location.reload()
    }, 1500)
  }

  const handleReset = () => {
    clearSupabaseConfig()
    setMessage('已重置为默认配置，即将刷新页面')
    setTimeout(() => {
      window.location.reload()
    }, 1500)
  }

  return (
    <div className="supabase-config-page">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate(-1)}>← 返回</button>
        <h1 className="page-title">Supabase 配置</h1>
        <div />
      </div>

      {message && <div className="supabase-config-message">{message}</div>}

      <div className="supabase-config-content">
        <div className="form-group">
          <label className="form-label">Project URL</label>
          <input
            type="url"
            className="form-input"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://xxxx.supabase.co"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Anon Key</label>
          <textarea
            className="form-textarea"
            value={anonKey}
            onChange={(e) => setAnonKey(e.target.value)}
            placeholder="eyJ..."
            rows={3}
          />
        </div>

        <div className="supabase-config-hint">
          修改后需刷新页面生效。可在 Supabase Dashboard → Settings → API 获取。
        </div>

        <div className="supabase-config-actions">
          <button className="btn-cancel" onClick={handleReset}>重置默认</button>
          <button className="btn-primary" onClick={handleSave}>保存并刷新</button>
        </div>
      </div>

      <div className="form-bottom-space" />
    </div>
  )
}
