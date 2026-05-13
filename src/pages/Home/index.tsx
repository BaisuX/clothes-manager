import { useState, useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClothesList } from '../../hooks/useClothes'
import WashBatchCard from '../../components/WashBatchCard'
import Icon from '../../components/Icon'
import { fetchRecentWashBatches, fetchAllWashBatches } from '../../services/washService'
import { fetchAllOutfits } from '../../services/outfitService'
import type { WashBatch, Outfit } from '../../types'
import { formatCurrency, formatDate } from '../../utils/dateUtils'
import { useDictionary } from '../../contexts/DictionaryContext'
import { DEFAULT_REMINDER_SETTINGS } from '../../types'
import './index.css'

export default function HomePage() {
  const RECENT_CLOTHES_INITIAL_COUNT = 6
  const RECENT_CLOTHES_LOAD_COUNT = 3
  const { clothes, loading, reload } = useClothesList()
  const [recentWashes, setRecentWashes] = useState<WashBatch[]>([])
  const [allWashes, setAllWashes] = useState<WashBatch[]>([])
  const [allOutfits, setAllOutfits] = useState<Outfit[]>([])
  const navigate = useNavigate()
  const { dictionaries } = useDictionary()
  const settings = dictionaries.reminderSettings || DEFAULT_REMINDER_SETTINGS

  useEffect(() => {
    reload()
    fetchRecentWashBatches(3).then(setRecentWashes)
    fetchAllWashBatches().then(setAllWashes)
    fetchAllOutfits().then(setAllOutfits)
  }, [reload])

  const stats = useMemo(() => {
    const active = clothes.filter((c) => c.status === 'active')
    const totalValue = clothes.reduce((sum, c) => sum + c.purchasePrice, 0)
    return {
      total: active.length,
      totalValue,
    }
  }, [clothes])

  const [expandedUnwashed, setExpandedUnwashed] = useState(false)
  const [visibleRecentClothesCount, setVisibleRecentClothesCount] = useState(RECENT_CLOTHES_INITIAL_COUNT)
  const recentClothesContainerRef = useRef<HTMLDivElement | null>(null)

  const clothStats = useMemo(() => {
    const stats: Record<string, { wearCount: number; lastWornDate: string; lastWashDate: string; wearsSinceLastWash: number }> = {}
    for (const c of clothes) {
      const outfits = allOutfits.filter((o) => o.clothesIds.includes(c.id))
      const washes = allWashes.filter((w) => w.clothesIds.includes(c.id))
      const lastWornDate = outfits
        .map((o) => o.date)
        .sort((a, b) => b.localeCompare(a))[0] || ''
      const lastWashDate = washes
        .map((w) => w.washDate)
        .sort((a, b) => b.localeCompare(a))[0] || ''
      const wearsSinceLastWash = lastWashDate
        ? outfits.filter((o) => o.date > lastWashDate).length
        : outfits.length
      stats[c.id] = { wearCount: outfits.length, lastWornDate, lastWashDate, wearsSinceLastWash }
    }
    return stats
  }, [clothes, allOutfits, allWashes])

  const reminders = useMemo(() => {
    const now = new Date()

    const idleClothes = settings.idleDaysThreshold > 0
      ? clothes.filter((c) => {
          if (c.status !== 'active') return false
          const lastWorn = clothStats[c.id]?.lastWornDate
          if (!lastWorn) return false
          const daysSince = Math.floor((now.getTime() - new Date(lastWorn).getTime()) / (1000 * 60 * 60 * 24))
          return daysSince >= settings.idleDaysThreshold
        })
      : []

    const unwashedClothes = settings.washReminderDays > 0
      ? clothes.filter((c) => {
          if (c.status !== 'active') return false
          const stat = clothStats[c.id]
          if (!stat || stat.wearCount === 0) return false
          if (!stat.lastWashDate) return true
          const daysSince = Math.floor((now.getTime() - new Date(stat.lastWashDate).getTime()) / (1000 * 60 * 60 * 24))
          return daysSince >= settings.washReminderDays
        })
      : []

    const wearCountClothes = settings.wearCountReminder > 0
      ? clothes.filter((c) => {
          if (c.status !== 'active') return false
          const stat = clothStats[c.id]
          if (!stat) return false
          return stat.wearsSinceLastWash >= settings.wearCountReminder
        })
      : []

    return { idleClothes, unwashedClothes, wearCountClothes }
  }, [clothes, clothStats, settings])

  const getClothNames = (ids: string[]) => {
    return ids
      .map((id) => clothes.find((c) => c.id === id))
      .filter(Boolean)
      .map((c) => c!.name)
  }

  useEffect(() => {
    setVisibleRecentClothesCount(RECENT_CLOTHES_INITIAL_COUNT)
  }, [clothes.length])

  const visibleRecentClothes = useMemo(() => {
    return clothes.slice(0, visibleRecentClothesCount)
  }, [clothes, visibleRecentClothesCount])

  const hasMoreRecentClothes = visibleRecentClothesCount < clothes.length

  const handleRecentClothesScroll = () => {
    const container = recentClothesContainerRef.current
    if (!container || !hasMoreRecentClothes) return

    const threshold = 32
    const remaining = container.scrollHeight - container.scrollTop - container.clientHeight

    if (remaining <= threshold) {
      setVisibleRecentClothesCount((prev) => Math.min(prev + RECENT_CLOTHES_LOAD_COUNT, clothes.length))
    }
  }

  if (loading) {
    return (
      <div className="home-page">
        <div className="page-header">
          <h1 className="page-title">衣物管理</h1>
        </div>
        <div className="loading">加载中...</div>
      </div>
    )
  }

  return (
    <div className="home-page">
      <div className="page-header">
        <h1 className="page-title">衣物管理</h1>
      </div>

      <div className="home-stats">
        <div className="stat-card" onClick={() => navigate('/clothes')}>
          <div className="stat-card__icon">
            <Icon name="clothes" size={28} />
          </div>
          <div className="stat-card__info">
            <div className="stat-card__value">{stats.total}</div>
            <div className="stat-card__label">使用中衣物</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card__icon">
            <Icon name="money" size={28} />
          </div>
          <div className="stat-card__info">
            <div className="stat-card__value">{formatCurrency(stats.totalValue)}</div>
            <div className="stat-card__label">衣物总价值</div>
          </div>
        </div>
      </div>

      {(reminders.idleClothes.length > 0 || reminders.unwashedClothes.length > 0 || reminders.wearCountClothes.length > 0) && (
        <div className="home-section">
          <div className="home-section__header">
            <span className="home-section__title home-section__title--warning">
              <Icon name="warning" size={18} /> 提醒
            </span>
          </div>
          {reminders.idleClothes.length > 0 && (
            <div className="home-alert home-alert--warn">
              <div className="home-alert__title">闲置衣物 ({reminders.idleClothes.length} 件)</div>
              <div className="home-alert__list">
                {reminders.idleClothes.slice(0, 3).map((c) => (
                  <span key={c.id} className="home-alert__tag" onClick={() => navigate(`/clothes/${c.id}`)}>
                    {c.name}
                  </span>
                ))}
                {reminders.idleClothes.length > 3 && (
                  <span className="home-alert__more">等 {reminders.idleClothes.length} 件</span>
                )}
              </div>
            </div>
          )}
          {reminders.unwashedClothes.length > 0 && (
            <div className={`home-alert home-alert--info home-alert--collapsible${expandedUnwashed ? ' is-expanded' : ''}`}>
              <button
                type="button"
                className="home-alert__header"
                aria-expanded={expandedUnwashed}
                onClick={() => setExpandedUnwashed((prev) => !prev)}
              >
                <span className="home-alert__title">久未清洗 ({reminders.unwashedClothes.length} 件)</span>
                <span className="home-alert__toggle">{expandedUnwashed ? '收起详情' : '查看详情'}</span>
              </button>

              {!expandedUnwashed && (
                <div className="home-alert__list">
                  {reminders.unwashedClothes.slice(0, 3).map((c) => (
                    <span key={c.id} className="home-alert__tag" onClick={() => navigate(`/clothes/${c.id}`)}>
                      {c.name}
                    </span>
                  ))}
                  {reminders.unwashedClothes.length > 3 && (
                    <span className="home-alert__more">等 {reminders.unwashedClothes.length} 件</span>
                  )}
                </div>
              )}

              {expandedUnwashed && (
                <div className="home-alert__details">
                  {reminders.unwashedClothes.map((c) => {
                    const stat = clothStats[c.id]
                    return (
                      <div key={c.id} className="home-alert__detail-item" onClick={() => navigate(`/clothes/${c.id}`)}>
                        <span className="home-alert__detail-name">{c.name}</span>
                        <span className="home-alert__detail-meta">
                          穿搭 {stat?.wearCount ?? 0} 次 · 最后穿搭 {stat?.lastWornDate ? formatDate(stat.lastWornDate) : '未记录'} · 上次清洗 {stat?.lastWashDate ? formatDate(stat.lastWashDate) : '未记录'}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
          {reminders.wearCountClothes.length > 0 && (
            <div className="home-alert home-alert--wear">
              <div className="home-alert__title">穿搭次数提醒 ({reminders.wearCountClothes.length} 件)</div>
              <div className="home-alert__list">
                {reminders.wearCountClothes.slice(0, 3).map((c) => (
                  <span key={c.id} className="home-alert__tag" onClick={() => navigate(`/clothes/${c.id}`)}>
                    {c.name}
                  </span>
                ))}
                {reminders.wearCountClothes.length > 3 && (
                  <span className="home-alert__more">等 {reminders.wearCountClothes.length} 件</span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="home-actions">
        <button className="home-action" onClick={() => navigate('/clothes/new')}>
          <span className="home-action__icon">
            <Icon name="plus" size={18} />
          </span>
          <span>添加衣物</span>
        </button>
        <button className="home-action" onClick={() => navigate('/wash/new')}>
          <span className="home-action__icon">
            <Icon name="wash" size={18} />
          </span>
          <span>记录洗衣</span>
        </button>
        <button className="home-action" onClick={() => navigate('/outfits/new')}>
          <span className="home-action__icon">
            <Icon name="outfit" size={18} />
          </span>
          <span>记录穿搭</span>
        </button>
      </div>

      <div className="home-section">
        <div className="home-section__header">
          <span className="home-section__title">最近清洗</span>
          <button className="btn-link btn-link--icon" onClick={() => navigate('/wash')}>
            <span>查看全部</span>
            <Icon name="arrowRight" size={14} />
          </button>
        </div>
        {recentWashes.length === 0 ? (
          <div className="home-empty">还没有清洗记录</div>
        ) : (
          recentWashes.map((batch) => {
            const clothNames = getClothNames(batch.clothesIds)

            return (
              <WashBatchCard
                key={batch.id}
                batch={batch}
                clothNames={clothNames}
                onClick={() => navigate(`/wash/${batch.id}`)}
                clampClothesLines={3}
              />
            )
          })
        )}
      </div>

      {clothes.length > 0 && (
        <div className="home-section">
          <div className="home-section__header">
            <span className="home-section__title">最近添加</span>
            <button className="btn-link btn-link--icon" onClick={() => navigate('/clothes')}>
              <span>查看全部</span>
              <Icon name="arrowRight" size={14} />
            </button>
          </div>
          <div ref={recentClothesContainerRef} className="home-recent-clothes" onScroll={handleRecentClothesScroll}>
            {visibleRecentClothes.map((c) => (
              <div key={c.id} className="recent-cloth-item" onClick={() => navigate(`/clothes/${c.id}`)}>
                <div className="recent-cloth-img">
                  {c.images.length > 0 ? (
                    <img src={c.images[0]} alt={c.name} />
                  ) : (
                    <span className="recent-cloth-placeholder">
                      <Icon name="empty" size={28} />
                    </span>
                  )}
                </div>
                <div className="recent-cloth-name">{c.name}</div>
              </div>
            ))}
            {hasMoreRecentClothes && <div className="home-recent-clothes__loading">继续下拉加载更多</div>}
          </div>
        </div>
      )}

      <div className="form-bottom-space" />
    </div>
  )
}
