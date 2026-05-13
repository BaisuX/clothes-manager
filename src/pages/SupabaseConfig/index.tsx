import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { getSupabaseConfig, setSupabaseConfig, hasSupabaseConfig } from '../../services/supabase'
import Icon from '../../components/Icon'
import './index.css'

export default function SupabaseConfigPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const current = getSupabaseConfig()
  const [url, setUrl] = useState(current.url)
  const [anonKey, setAnonKey] = useState(current.anonKey)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [testing, setTesting] = useState(false)

  const isFromGuard = !hasSupabaseConfig() && location.key === 'default'

  const validateConfig = (url: string, key: string): string | null => {
    if (!url.trim()) return 'URL 不能为空'
    if (!key.trim()) return 'Key 不能为空'
    if (!url.includes('supabase.co')) return 'URL 格式不正确'
    if (!key.startsWith('eyJ')) return 'Key 格式不正确'
    return null
  }

  const handleSave = async () => {
    const validationError = validateConfig(url, anonKey)
    if (validationError) {
      setError(validationError)
      return
    }
    setError('')
    setTesting(true)
    
    try {
      setSupabaseConfig(url.trim(), anonKey.trim())
      setMessage('保存成功，即将跳转到首页')
      setTimeout(() => {
        navigate('/', { replace: true })
        window.location.reload()
      }, 1500)
    } catch {
      setError('保存失败，请重试')
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="supabase-config-page">
      <div className="page-header">
        <button className="btn-back btn-back--icon" onClick={() => navigate(-1)}><Icon name="arrowLeft" size={16} /> 返回</button>
        <h1 className="page-title">Supabase 配置</h1>
        <div />
      </div>

      {isFromGuard && (
        <div className="supabase-config-warning">
          请先配置 Supabase 连接信息才能使用应用
        </div>
      )}

      {message && <div className="supabase-config-message">{message}</div>}
      {error && <div className="supabase-config-error">{error}</div>}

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
          可在 Supabase Dashboard → Settings → API 获取配置信息。
        </div>

        <div className="supabase-config-actions">
          <button 
            className="btn-primary" 
            onClick={handleSave}
            disabled={testing}
          >
            {testing ? '测试中...' : '保存并跳转'}
          </button>
        </div>
      </div>

      <div className="form-bottom-space" />
    </div>
  )
}
