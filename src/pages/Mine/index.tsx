import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClothesList } from '../../hooks/useClothes'
import { useOutfitList } from '../../hooks/useOutfit'
import { useWashBatches } from '../../hooks/useWash'
import { formatCurrency } from '../../utils/dateUtils'
import { exportAll, downloadJson, importAll } from '../../services/exportService'
import type { ExportData } from '../../types'
import './index.css'

export default function MinePage() {
  const { clothes } = useClothesList()
  const { outfits } = useOutfitList()
  const { batches } = useWashBatches()
  const navigate = useNavigate()
  const [importing, setImporting] = useState(false)
  const [message, setMessage] = useState('')

  const totalValue = clothes.reduce((sum, c) => sum + c.purchasePrice, 0)

  const handleExport = async () => {
    try {
      const data = await exportAll()
      downloadJson(data)
      setMessage('导出成功')
    } catch (e) {
      setMessage('导出失败')
    }
    setTimeout(() => setMessage(''), 3000)
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    try {
      const text = await file.text()
      const data: ExportData = JSON.parse(text)
      if (!data.version) throw new Error('无效的备份文件')
      await importAll(data)
      setMessage('导入成功，刷新页面查看')
    } catch (err) {
      setMessage('导入失败：文件格式错误')
    } finally {
      setImporting(false)
      setTimeout(() => setMessage(''), 3000)
    }
  }

  const menuItems = [
    { icon: '🔔', label: '提醒设置', desc: '自定义闲置/清洗提醒阈值', path: '/reminders' },
    { icon: '📊', label: '数据统计看板', desc: '品类/季节/颜色分布、消费分析', path: '/stats' },
    { icon: '⚙️', label: '字典管理', desc: '自定义品类、材质、颜色等选项', path: '/settings' },
    { icon: '🔄', label: '图片迁移', desc: '旧 base64 图片迁移至 Supabase Storage', path: '/migrate' },
  ]

  return (
    <div className="mine-page">
      <div className="mine-header">
        <div className="mine-header__avatar">👤</div>
        <div className="mine-header__info">
          <div className="mine-header__title">我的衣橱</div>
          <div className="mine-header__desc">管理你的衣物资产</div>
        </div>
      </div>

      {message && <div className="mine-message">{message}</div>}

      <div className="mine-stats">
        <div className="mine-stats__item">
          <div className="mine-stats__value">{clothes.length}</div>
          <div className="mine-stats__label">衣物总数</div>
        </div>
        <div className="mine-stats__divider" />
        <div className="mine-stats__item">
          <div className="mine-stats__value">{outfits.length}</div>
          <div className="mine-stats__label">穿搭记录</div>
        </div>
        <div className="mine-stats__divider" />
        <div className="mine-stats__item">
          <div className="mine-stats__value">{batches.length}</div>
          <div className="mine-stats__label">清洗记录</div>
        </div>
        <div className="mine-stats__divider" />
        <div className="mine-stats__item">
          <div className="mine-stats__value">{formatCurrency(totalValue)}</div>
          <div className="mine-stats__label">总价值</div>
        </div>
      </div>

      <div className="mine-menu">
        {menuItems.map((item) => (
          <div key={item.path} className="mine-menu-item" onClick={() => navigate(item.path)}>
            <span className="mine-menu-item__icon">{item.icon}</span>
            <div className="mine-menu-item__info">
              <div className="mine-menu-item__label">{item.label}</div>
              <div className="mine-menu-item__desc">{item.desc}</div>
            </div>
            <span className="mine-menu-item__arrow">›</span>
          </div>
        ))}
      </div>

      <div className="mine-menu">
        <div className="mine-menu-section-title">数据管理</div>
        <div className="mine-menu-item" onClick={handleExport}>
          <span className="mine-menu-item__icon">📤</span>
          <div className="mine-menu-item__info">
            <div className="mine-menu-item__label">导出数据</div>
            <div className="mine-menu-item__desc">导出所有数据为 JSON 文件</div>
          </div>
          <span className="mine-menu-item__arrow">›</span>
        </div>
        <label className="mine-menu-item">
          <span className="mine-menu-item__icon">📥</span>
          <div className="mine-menu-item__info">
            <div className="mine-menu-item__label">导入数据</div>
            <div className="mine-menu-item__desc">{importing ? '导入中...' : '从 JSON 文件恢复数据'}</div>
          </div>
          <input type="file" accept=".json" onChange={handleImport} hidden disabled={importing} />
          <span className="mine-menu-item__arrow">›</span>
        </label>
      </div>

      <div className="mine-version">v2.0.0</div>
      <div className="form-bottom-space" />
    </div>
  )
}
