import { useParams, useNavigate } from 'react-router-dom'
import { useClothesDetail } from '../../hooks/useClothes'
import { CATEGORY_ICONS, STATUS_OPTIONS, WASH_LIFE_LIMITS } from '../../utils/constants'
import { formatDate, formatCurrency, formatDateRelative } from '../../utils/dateUtils'
import { useEffect, useState, useMemo } from 'react'
import type { WashBatch } from '../../types'
import { fetchAllWashBatches } from '../../services/washService'
import Icon from '../../components/Icon'
import './index.css'

export default function ClothesDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { clothes, loading } = useClothesDetail(id)
  const navigate = useNavigate()
  const [washHistory, setWashHistory] = useState<WashBatch[]>([])

  useEffect(() => {
    if (!id) return
    fetchAllWashBatches().then((batches) => {
      setWashHistory(
        batches
          .filter((b) => b.clothesIds.includes(id))
          .sort((a, b) => new Date(b.washDate).getTime() - new Date(a.washDate).getTime())
      )
    })
  }, [id])

  const daysSincePurchase = useMemo(() => {
    if (!clothes?.purchaseDate) return null
    const diffMs = new Date().getTime() - new Date(clothes.purchaseDate).getTime()
    return Math.floor(diffMs / (1000 * 60 * 60 * 24))
  }, [clothes?.purchaseDate])

  const costPerWear = useMemo(() => {
    if (!clothes?.purchasePrice || !clothes.wearCount) return null
    return clothes.purchasePrice / clothes.wearCount
  }, [clothes?.purchasePrice, clothes?.wearCount])

  const actualCostPerWear = useMemo(() => {
    if (!clothes?.purchasePrice || !clothes.wearCount) return null
    const resale = clothes.resalePrice || 0
    const netCost = clothes.purchasePrice - resale
    if (netCost <= 0) return 0
    return netCost / clothes.wearCount
  }, [clothes?.purchasePrice, clothes?.wearCount, clothes?.resalePrice])

  const washLifeInfo = useMemo(() => {
    if (!clothes || washHistory.length === 0) return null
    const limits = clothes.materials
      .map((m) => WASH_LIFE_LIMITS[m])
      .filter((l): l is number => l !== undefined)
    if (limits.length === 0) return null
    const limit = Math.min(...limits)
    const current = washHistory.length
    const percent = Math.min((current / limit) * 100, 100)
    return { limit, current, percent }
  }, [clothes, washHistory.length])

  if (loading || !clothes) {
    return (
      <div className="detail-page">
        <div className="page-header">
          <button className="btn-back" onClick={() => navigate(-1)}>← 返回</button>
          <h1 className="page-title">衣物详情</h1>
          <div />
        </div>
        <div className="loading">加载中...</div>
      </div>
    )
  }

  const statusLabel = STATUS_OPTIONS.find((s) => s.value === clothes.status)?.label || clothes.status

  return (
    <div className="detail-page">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate(-1)}>← 返回</button>
        <h1 className="page-title">衣物详情</h1>
        <button className="btn-edit" onClick={() => navigate(`/clothes/${clothes.id}/edit`)}>编辑</button>
      </div>

      <div className="detail-card">
        <div className="detail-images">
          {clothes.images.length > 0 ? (
            <div className="detail-image-main">
              <img src={clothes.images[0]} alt={clothes.name} />
            </div>
          ) : (
            <div className="detail-image-placeholder"><Icon name={CATEGORY_ICONS[clothes.category]} size={48} /></div>
          )}
          {clothes.images.length > 1 && (
            <div className="detail-image-thumbs">
              {clothes.images.slice(1).map((img, i) => (
                <img key={i} src={img} alt="" className="detail-thumb" />
              ))}
            </div>
          )}
        </div>

        <div className="detail-body">
          <div className="detail-name">{clothes.name}</div>
          <div className="detail-status">
            <span className={`status-badge status-badge--${clothes.status}`}>{statusLabel}</span>
            <span className="detail-category"><Icon name={CATEGORY_ICONS[clothes.category]} size={14} /> {clothes.category}</span>
          </div>

          <div className="detail-section">
            <div className="detail-section-title">购买信息</div>
            <div className="detail-grid">
              {clothes.purchasePrice > 0 && (
                <div className="detail-item">
                  <span className="detail-label">价格</span>
                  <span className="detail-value detail-value--price">{formatCurrency(clothes.purchasePrice)}</span>
                </div>
              )}
              {clothes.purchaseDate && (
                <div className="detail-item">
                  <span className="detail-label">购买日期</span>
                  <span className="detail-value">{formatDate(clothes.purchaseDate)}</span>
                </div>
              )}
              {clothes.brand && (
                <div className="detail-item">
                  <span className="detail-label">品牌</span>
                  <span className="detail-value">{clothes.brand}</span>
                </div>
              )}
              {clothes.purchaseChannel && (
                <div className="detail-item">
                  <span className="detail-label">购买渠道</span>
                  <span className="detail-value">{clothes.purchaseChannel}</span>
                </div>
              )}
            </div>
          </div>

          <div className="detail-section">
            <div className="detail-section-title">衣物属性</div>
            <div className="detail-grid">
              {clothes.color && (
                <div className="detail-item">
                  <span className="detail-label">颜色</span>
                  <span className="detail-value">{clothes.color}</span>
                </div>
              )}
              {clothes.size && (
                <div className="detail-item">
                  <span className="detail-label">尺码</span>
                  <span className="detail-value">{clothes.size}</span>
                </div>
              )}
              {clothes.seasons.length > 0 && (
                <div className="detail-item">
                  <span className="detail-label">季节</span>
                  <span className="detail-value">{clothes.seasons.join(' / ')}</span>
                </div>
              )}
              {clothes.thickness && (
                <div className="detail-item">
                  <span className="detail-label">厚度</span>
                  <span className="detail-value">{clothes.thickness}</span>
                </div>
              )}
              {clothes.materials.length > 0 && (
                <div className="detail-item detail-item--full">
                  <span className="detail-label">材质</span>
                  <span className="detail-value">{clothes.materials.join(' / ')}</span>
                </div>
              )}
            </div>
          </div>

          <div className="detail-section">
            <div className="detail-section-title">存放与护理</div>
            <div className="detail-grid">
              {clothes.storageLocation && (
                <div className="detail-item">
                  <span className="detail-label">存放位置</span>
                  <span className="detail-value">{clothes.storageLocation}</span>
                </div>
              )}
              {clothes.washRequirement && (
                <div className="detail-item">
                  <span className="detail-label">洗涤要求</span>
                  <span className="detail-value">{clothes.washRequirement}</span>
                </div>
              )}
              <div className="detail-item">
                <span className="detail-label">累计清洗</span>
                <span className="detail-value">{washHistory.length} 次</span>
              </div>
            </div>
          </div>

          {clothes.notes && (
            <div className="detail-section">
              <div className="detail-section-title">备注</div>
              <div className="detail-notes">{clothes.notes}</div>
            </div>
          )}

          <div className="detail-section">
            <div className="detail-section-title">生命周期</div>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-label">穿着次数</span>
                <span className="detail-value">{clothes.wearCount || 0} 次</span>
              </div>
              {clothes.lastWornDate && (
                <div className="detail-item">
                  <span className="detail-label">最后穿着</span>
                  <span className="detail-value">{formatDate(clothes.lastWornDate)}</span>
                </div>
              )}
              {clothes.lastWashDate && (
                <div className="detail-item">
                  <span className="detail-label">最后清洗</span>
                  <span className="detail-value">{formatDate(clothes.lastWashDate)}</span>
                </div>
              )}
              {daysSincePurchase !== null && (
                <div className="detail-item">
                  <span className="detail-label">购买至今</span>
                  <span className="detail-value">{daysSincePurchase} 天</span>
                </div>
              )}
              {costPerWear !== null && (
                <div className="detail-item">
                  <span className="detail-label">单次穿着成本</span>
                  <span className="detail-value detail-value--price">{formatCurrency(costPerWear)}</span>
                </div>
              )}
              {actualCostPerWear !== null && (clothes.resalePrice > 0 || clothes.status === 'donated') && (
                <div className="detail-item">
                  <span className="detail-label">实际使用成本</span>
                  <span className="detail-value detail-value--price">{actualCostPerWear === 0 ? '已回本' : formatCurrency(actualCostPerWear)}</span>
                </div>
              )}
            </div>

            {washLifeInfo && (
              <div className="detail-life-bar">
                <div className="detail-life-bar__header">
                  <span className="detail-life-bar__label">清洗寿命</span>
                  <span className={`detail-life-bar__ratio ${washLifeInfo.percent >= 100 ? 'detail-life-bar__ratio--danger' : washLifeInfo.percent >= 80 ? 'detail-life-bar__ratio--warn' : ''}`}>
                    {washLifeInfo.current} / {washLifeInfo.limit} 次
                  </span>
                </div>
                <div className="detail-life-bar__track">
                  <div
                    className={`detail-life-bar__fill ${washLifeInfo.percent >= 100 ? 'detail-life-bar__fill--danger' : washLifeInfo.percent >= 80 ? 'detail-life-bar__fill--warn' : ''}`}
                    style={{ width: `${washLifeInfo.percent}%` }}
                  />
                </div>
                {washLifeInfo.percent >= 100 && (
                  <div className="detail-life-bar__hint detail-life-bar__hint--danger">已超过建议清洗上限，建议关注衣物状态</div>
                )}
                {washLifeInfo.percent >= 80 && washLifeInfo.percent < 100 && (
                  <div className="detail-life-bar__hint detail-life-bar__hint--warn">接近建议清洗上限</div>
                )}
              </div>
            )}
          </div>

          {(clothes.discardDate || clothes.discardReason) && (
            <div className="detail-section">
              <div className="detail-section-title">淘汰/转卖信息</div>
              <div className="detail-grid">
                {clothes.discardDate && (
                  <div className="detail-item">
                    <span className="detail-label">日期</span>
                    <span className="detail-value">{formatDate(clothes.discardDate)}</span>
                  </div>
                )}
                {clothes.discardReason && (
                  <div className="detail-item">
                    <span className="detail-label">原因</span>
                    <span className="detail-value">{clothes.discardReason}</span>
                  </div>
                )}
                {clothes.resalePrice > 0 && (
                  <div className="detail-item">
                    <span className="detail-label">转卖价格</span>
                    <span className="detail-value detail-value--price">{formatCurrency(clothes.resalePrice)}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="detail-section detail-section--pad">
        <div className="detail-section-title">清洗历史 ({washHistory.length})</div>
        {washHistory.length === 0 ? (
          <div className="detail-empty">暂无清洗记录</div>
        ) : (
          <div className="wash-timeline">
            {washHistory.map((w) => (
              <div key={w.id} className="wash-timeline-item">
                <div className="wash-timeline-dot" />
                <div className="wash-timeline-content">
                  <div className="wash-timeline-date">{formatDateRelative(w.washDate)}</div>
                  <div className="wash-timeline-method">{w.washMethod}</div>
                  {w.notes && <div className="wash-timeline-notes">{w.notes}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="form-bottom-space" />
    </div>
  )
}
