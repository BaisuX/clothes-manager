import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useClothesList } from '../../hooks/useClothes'
import { useWashDetail } from '../../hooks/useWash'
import { formatDate, formatDateRelative } from '../../utils/dateUtils'
import Icon from '../../components/Icon'
import './index.css'

export default function WashDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { batch, loading } = useWashDetail(id)
  const { clothes, loading: clothesLoading } = useClothesList()

  const clothNames = useMemo(() => {
    if (!batch) return []

    return batch.clothesIds.map((clothId) => {
      const cloth = clothes.find((item) => item.id === clothId)
      return cloth?.name || '已删除衣物'
    })
  }, [batch, clothes])

  if (loading || clothesLoading) {
    return (
      <div className="wash-detail-page">
        <div className="page-header">
          <button className="btn-back btn-back--icon" onClick={() => navigate(-1)}><Icon name="arrowLeft" size={16} /> 返回</button>
          <h1 className="page-title">清洗详情</h1>
          <div />
        </div>
        <div className="loading">加载中...</div>
      </div>
    )
  }

  if (!batch) {
    return (
      <div className="wash-detail-page">
        <div className="page-header">
          <button className="btn-back btn-back--icon" onClick={() => navigate(-1)}><Icon name="arrowLeft" size={16} /> 返回</button>
          <h1 className="page-title">清洗详情</h1>
          <div />
        </div>
        <div className="wash-detail-card">
          <div className="detail-empty">未找到这条清洗记录</div>
        </div>
      </div>
    )
  }

  return (
    <div className="wash-detail-page">
      <div className="page-header">
        <button className="btn-back btn-back--icon" onClick={() => navigate(-1)}><Icon name="arrowLeft" size={16} /> 返回</button>
        <h1 className="page-title">清洗详情</h1>
        <button className="btn-edit" onClick={() => navigate(`/wash/${batch.id}/edit`)}>修改</button>
      </div>

      <div className="wash-detail-card">
        <div className="wash-detail-hero">
          <div>
            <div className="wash-detail-hero__label">清洗日期</div>
            <div className="wash-detail-hero__date">{formatDate(batch.washDate)}</div>
            <div className="wash-detail-hero__meta">{formatDateRelative(batch.washDate)} · {batch.washMethod}</div>
          </div>
          <div className="wash-detail-hero__icon">
            <Icon name="wash" size={28} />
          </div>
        </div>

        <div className="wash-detail-section">
          <div className="wash-detail-section__title">清洗信息</div>
          <div className="wash-detail-grid">
            <div className="wash-detail-item">
              <span className="wash-detail-item__label">清洗方式</span>
              <span className="wash-detail-item__value">{batch.washMethod}</span>
            </div>
            <div className="wash-detail-item">
              <span className="wash-detail-item__label">衣物数量</span>
              <span className="wash-detail-item__value">{batch.clothesIds.length} 件</span>
            </div>
            <div className="wash-detail-item">
              <span className="wash-detail-item__label">水温</span>
              <span className="wash-detail-item__value">{batch.waterTemperature || '不限'}</span>
            </div>
            <div className="wash-detail-item">
              <span className="wash-detail-item__label">时长</span>
              <span className="wash-detail-item__value">{batch.duration > 0 ? `${batch.duration} 分钟` : '未记录'}</span>
            </div>
            <div className="wash-detail-item">
              <span className="wash-detail-item__label">柔顺剂</span>
              <span className="wash-detail-item__value">{batch.usedFabricSoftener ? '已使用' : '未使用'}</span>
            </div>
            <div className="wash-detail-item">
              <span className="wash-detail-item__label">烘干</span>
              <span className="wash-detail-item__value">{batch.dried ? '已烘干' : '未烘干'}</span>
            </div>
          </div>
        </div>

        <div className="wash-detail-section">
          <div className="wash-detail-section__title">包含衣物</div>
          <div className="wash-detail-tags">
            {clothNames.map((name, index) => (
              <span key={`${name}-${index}`} className="wash-detail-tag">{name}</span>
            ))}
          </div>
        </div>

        {batch.notes && (
          <div className="wash-detail-section">
            <div className="wash-detail-section__title">备注</div>
            <div className="wash-detail-notes">{batch.notes}</div>
          </div>
        )}
      </div>
    </div>
  )
}
