import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClothesList } from '../../hooks/useClothes'
import { useOutfitList } from '../../hooks/useOutfit'
import { useWashBatches } from '../../hooks/useWash'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'
import { useSyncStatus } from '../../hooks/useSyncStatus'
import { formatCurrency } from '../../utils/dateUtils'
import Icon from '../../components/Icon'
import ExportMenu from '../../components/ExportMenu'
import ImportWizard from '../../components/ImportWizard'
import './index.css'

export default function MinePage() {
  const { clothes, reload: reloadClothes } = useClothesList()
  const { outfits, reload: reloadOutfits } = useOutfitList()
  const { batches, reload: reloadBatches } = useWashBatches()
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const { updateSyncTime, formatLastSync } = useSyncStatus()
  const [showExport, setShowExport] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [message, setMessage] = useState('')

  const totalValue = clothes.reduce((sum, c) => sum + c.purchasePrice, 0)

  useEffect(() => {
    if (clothes.length > 0 || outfits.length > 0 || batches.length > 0) {
      updateSyncTime()
    }
  }, [clothes.length, outfits.length, batches.length, updateSyncTime])

  const handleRefresh = async () => {
    await Promise.all([reloadClothes(), reloadOutfits(), reloadBatches()])
    setMessage('刷新成功')
    setTimeout(() => setMessage(''), 2000)
  }

  const handleImportComplete = () => {
    setShowImport(false)
    reloadClothes()
    reloadOutfits()
    reloadBatches()
    setMessage('导入成功')
    setTimeout(() => setMessage(''), 3000)
  }

  const menuItems = [
    { icon: 'bell' as const, label: '提醒设置', desc: '自定义闲置/清洗提醒阈值', path: '/reminders' },
    { icon: 'chart' as const, label: '数据统计看板', desc: '品类/季节/颜色分布、消费分析', path: '/stats' },
    { icon: 'settings' as const, label: '字典管理', desc: '自定义品类、材质、颜色等选项', path: '/settings' },
    { icon: 'refresh' as const, label: '图片迁移', desc: '旧 base64 图片迁移至 Supabase Storage', path: '/migrate' },
    { icon: 'storage' as const, label: 'Supabase 配置', desc: '修改数据库连接地址和密钥', path: '/supabase-config' },
  ]

  return (
    <div className="mine-page">
      <div className="mine-header">
        <div className="mine-header__avatar">
          <Icon name="user" size={28} />
        </div>
        <div className="mine-header__info">
          <div className="mine-header__title">我的衣橱</div>
          <div className="mine-header__desc">管理你的衣物资产</div>
        </div>
      </div>

      <div className={`mine-sync ${!online ? 'mine-sync--offline' : ''}`}>
        <span className="mine-sync__indicator">
          <span className="mine-sync__dot" />
        </span>
        <span className="mine-sync__text">
          {online ? (
            <>
              <span className="mine-sync__label">已同步</span>
              <span className="mine-sync__time">{formatLastSync()}</span>
            </>
          ) : (
            <span className="mine-sync__label">网络不可用</span>
          )}
        </span>
        {online && (
          <button className="mine-sync__refresh" onClick={handleRefresh} aria-label="刷新数据">
            <Icon name="refresh" size={14} />
            <span>刷新</span>
          </button>
        )}
      </div>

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

      {message && <div className="mine-message">{message}</div>}

      <div className="mine-menu">
        {menuItems.map((item) => (
          <div key={item.path} className="mine-menu-item" onClick={() => navigate(item.path)}>
            <span className="mine-menu-item__icon">
              <Icon name={item.icon} size={20} />
            </span>
            <div className="mine-menu-item__info">
              <div className="mine-menu-item__label">{item.label}</div>
              <div className="mine-menu-item__desc">{item.desc}</div>
            </div>
            <span className="mine-menu-item__arrow">
              <Icon name="arrowRight" size={16} />
            </span>
          </div>
        ))}
      </div>

      <div className="mine-menu">
        <div className="mine-menu-section-title">数据管理</div>
        <div className="mine-menu-item" onClick={() => setShowExport(true)}>
          <span className="mine-menu-item__icon">
            <Icon name="export" size={20} />
          </span>
          <div className="mine-menu-item__info">
            <div className="mine-menu-item__label">导出数据</div>
            <div className="mine-menu-item__desc">导出为 JSON / CSV / 含图片备份</div>
          </div>
          <span className="mine-menu-item__arrow">
            <Icon name="arrowRight" size={16} />
          </span>
        </div>
        <div className="mine-menu-item" onClick={() => setShowImport(true)}>
          <span className="mine-menu-item__icon">
            <Icon name="import" size={20} />
          </span>
          <div className="mine-menu-item__info">
            <div className="mine-menu-item__label">导入数据</div>
            <div className="mine-menu-item__desc">从备份文件恢复数据</div>
          </div>
          <span className="mine-menu-item__arrow">
            <Icon name="arrowRight" size={16} />
          </span>
        </div>
      </div>

      <div className="mine-version">v1.5.0</div>
      <div className="form-bottom-space" />

      {showExport && <ExportMenu onClose={() => setShowExport(false)} />}
      {showImport && <ImportWizard onClose={() => setShowImport(false)} onComplete={handleImportComplete} />}
    </div>
  )
}
