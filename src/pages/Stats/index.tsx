import { useMemo } from 'react'
import { useClothesList } from '../../hooks/useClothes'
import { useWashBatches } from '../../hooks/useWash'
import { useDictionary } from '../../contexts/DictionaryContext'
import { CATEGORY_ICONS, WASH_LIFE_LIMITS } from '../../utils/constants'
import { formatCurrency } from '../../utils/dateUtils'
import type { BarStat } from '../../types'
import './index.css'

const BAR_COLORS = ['var(--color-primary)', 'var(--color-danger)', 'var(--color-info)', 'var(--color-warn)', '#9b59b6', '#1abc9c', '#e74c3c', '#34495e']

export default function StatsPage() {
  const { clothes, loading: clothesLoading } = useClothesList()
  const { batches, loading: batchesLoading } = useWashBatches()
  const { dictionaries } = useDictionary()

  const loading = clothesLoading || batchesLoading

  const overview = useMemo(() => {
    const active = clothes.filter((c) => c.status === 'active')
    const idle = clothes.filter((c) => c.status === 'idle')
    const discarded = clothes.filter((c) => c.status === 'discarded')
    const donated = clothes.filter((c) => c.status === 'donated')
    const totalValue = clothes.reduce((sum, c) => sum + c.purchasePrice, 0)
    return { total: clothes.length, active: active.length, idle: idle.length, discarded: discarded.length, donated: donated.length, totalValue }
  }, [clothes])

  const categoryStats = useMemo(() => {
    const map = new Map<string, { count: number; value: number }>()
    for (const c of clothes) {
      const prev = map.get(c.category) || { count: 0, value: 0 }
      map.set(c.category, { count: prev.count + 1, value: prev.value + c.purchasePrice })
    }
    return dictionaries.categories
      .map((cat) => ({ label: cat, count: map.get(cat)?.count || 0, value: map.get(cat)?.value || 0 }))
      .filter((s) => s.count > 0)
      .sort((a, b) => b.count - a.count)
  }, [clothes, dictionaries.categories])

  const seasonStats = useMemo(() => {
    const map = new Map<string, number>()
    for (const c of clothes) {
      for (const s of c.seasons) {
        map.set(s, (map.get(s) || 0) + 1)
      }
    }
    return dictionaries.seasons.map((s) => ({ label: s, count: map.get(s) || 0 }))
  }, [clothes, dictionaries.seasons])

  const colorStats = useMemo(() => {
    const map = new Map<string, number>()
    for (const c of clothes) {
      if (c.color) {
        map.set(c.color, (map.get(c.color) || 0) + 1)
      }
    }
    return Array.from(map.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
  }, [clothes])

  const monthlyWashStats = useMemo(() => {
    const now = new Date()
    const months: string[] = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
    }
    const map = new Map<string, number>()
    for (const b of batches) {
      const key = b.washDate.slice(0, 7)
      map.set(key, (map.get(key) || 0) + 1)
    }
    return months.map((m) => ({
      label: `${parseInt(m.slice(5))}月`,
      count: map.get(m) || 0,
    }))
  }, [batches])

  const spendingByCategory = useMemo(() => {
    const map = new Map<string, number>()
    for (const c of clothes) {
      map.set(c.category, (map.get(c.category) || 0) + c.purchasePrice)
    }
    return dictionaries.categories
      .map((cat) => ({ label: cat, count: map.get(cat) || 0 }))
      .filter((s) => s.count > 0)
      .sort((a, b) => b.count - a.count)
  }, [clothes, dictionaries.categories])

  const valueByStatus = useMemo(() => {
    const groups: Record<string, number> = { active: 0, idle: 0, discarded: 0, donated: 0 }
    for (const c of clothes) {
      groups[c.status] = (groups[c.status] || 0) + c.purchasePrice
    }
    return [
      { label: '使用中', count: groups.active, color: 'var(--color-primary)' },
      { label: '闲置', count: groups.idle, color: 'var(--color-warn)' },
      { label: '已淘汰', count: groups.discarded, color: 'var(--color-text-muted)' },
      { label: '已捐赠/转卖', count: groups.donated, color: 'var(--color-info)' },
    ].filter((s) => s.count > 0)
  }, [clothes])

  if (loading) {
    return (
      <div className="stats-page">
        <div className="page-header">
          <h1 className="page-title">数据统计</h1>
        </div>
        <div className="loading">加载中...</div>
      </div>
    )
  }

  if (clothes.length === 0) {
    return (
      <div className="stats-page">
        <div className="page-header">
          <h1 className="page-title">数据统计</h1>
        </div>
        <div className="stats-empty">暂无数据，添加衣物后即可查看统计</div>
      </div>
    )
  }

  return (
    <div className="stats-page">
      <div className="page-header">
        <h1 className="page-title">数据统计</h1>
      </div>

      <div className="stats-content">
        <div className="stats-section">
          <h2 className="stats-section__title">资产概览</h2>
          <div className="stats-overview">
            <div className="stats-overview__grid">
              <div className="stats-overview__item">
                <div className="stats-overview__value">{overview.total}</div>
                <div className="stats-overview__label">总数</div>
              </div>
              <div className="stats-overview__item">
                <div className="stats-overview__value stats-overview__value--primary">{overview.active}</div>
                <div className="stats-overview__label">使用中</div>
              </div>
              <div className="stats-overview__item">
                <div className="stats-overview__value stats-overview__value--warn">{overview.idle}</div>
                <div className="stats-overview__label">闲置</div>
              </div>
              <div className="stats-overview__item">
                <div className="stats-overview__value stats-overview__value--muted">{overview.discarded}</div>
                <div className="stats-overview__label">已淘汰</div>
              </div>
              <div className="stats-overview__item">
                <div className="stats-overview__value stats-overview__value--info">{overview.donated}</div>
                <div className="stats-overview__label">已捐赠/转卖</div>
              </div>
            </div>
            <div className="stats-overview__total">
              总价值 <span className="stats-overview__total-value">{formatCurrency(overview.totalValue)}</span>
            </div>
          </div>
        </div>

        <BarChartSection title="品类分布" stats={categoryStats} showValue />

        <BarChartSection title="季节分布" stats={seasonStats} />

        {colorStats.length > 0 && (
          <div className="stats-section">
            <h2 className="stats-section__title">颜色分布</h2>
            <div className="stats-bars">
              {colorStats.map((s) => (
                <div key={s.label} className="stats-bar-row">
                  <span className="stats-bar-label">{s.label}</span>
                  <div className="stats-bar-track">
                    <div
                      className="stats-bar-fill"
                      style={{ width: `${(s.count / (colorStats[0]?.count || 1)) * 100}%` }}
                    />
                  </div>
                  <span className="stats-bar-count">{s.count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="stats-section">
          <h2 className="stats-section__title">近6个月清洗频次</h2>
          <div className="stats-columns">
            {monthlyWashStats.map((s, i) => {
              const max = Math.max(...monthlyWashStats.map((m) => m.count), 1)
              return (
                <div key={s.label} className="stats-column-item">
                  <div className="stats-column-value">{s.count}</div>
                  <div className="stats-column-bar-wrap">
                    <div
                      className="stats-column-bar"
                      style={{ height: `${(s.count / max) * 100}%`, backgroundColor: BAR_COLORS[i % BAR_COLORS.length] }}
                    />
                  </div>
                  <div className="stats-column-label">{s.label}</div>
                </div>
              )
            })}
          </div>
        </div>

        {spendingByCategory.length > 0 && (
          <BarChartSection title="品类消费排行" stats={spendingByCategory} showValue isCurrency />
        )}

        {valueByStatus.length > 0 && (
          <div className="stats-section">
            <h2 className="stats-section__title">状态价值分布</h2>
            <div className="stats-bars">
              {valueByStatus.map((s) => {
                const max = Math.max(...valueByStatus.map((v) => v.count), 1)
                return (
                  <div key={s.label} className="stats-bar-row">
                    <span className="stats-bar-label">{s.label}</span>
                    <div className="stats-bar-track">
                      <div
                        className="stats-bar-fill"
                        style={{
                          width: `${(s.count / max) * 100}%`,
                          backgroundColor: s.color,
                        }}
                      />
                    </div>
                    <span className="stats-bar-count">{formatCurrency(s.count)}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {(() => {
          const wornClothes = clothes
            .filter((c) => c.wearCount > 0)
            .sort((a, b) => b.wearCount - a.wearCount)
            .slice(0, 10)
          if (wornClothes.length === 0) return null
          const max = wornClothes[0].wearCount
          return (
            <div className="stats-section">
              <h2 className="stats-section__title">穿着频次排行 TOP 10</h2>
              <div className="stats-bars">
                {wornClothes.map((c) => (
                  <div key={c.id} className="stats-bar-row">
                    <span className="stats-bar-label">{c.name}</span>
                    <div className="stats-bar-track">
                      <div
                        className="stats-bar-fill"
                        style={{ width: `${(c.wearCount / max) * 100}%` }}
                      />
                    </div>
                    <span className="stats-bar-count">{c.wearCount} 次</span>
                  </div>
                ))}
              </div>
            </div>
          )
        })()}

        {(() => {
          const costClothes = clothes
            .filter((c) => c.wearCount > 0 && c.purchasePrice > 0)
            .map((c) => ({ ...c, costPerWear: c.purchasePrice / c.wearCount }))
            .sort((a, b) => a.costPerWear - b.costPerWear)
            .slice(0, 10)
          if (costClothes.length === 0) return null
          const max = costClothes[costClothes.length - 1].costPerWear
          return (
            <div className="stats-section">
              <h2 className="stats-section__title">单次穿着成本排行 TOP 10</h2>
              <div className="stats-bars">
                {costClothes.map((c) => (
                  <div key={c.id} className="stats-bar-row">
                    <span className="stats-bar-label">{c.name}</span>
                    <div className="stats-bar-track">
                      <div
                        className="stats-bar-fill"
                        style={{ width: `${(c.costPerWear / max) * 100}%`, backgroundColor: 'var(--color-primary)' }}
                      />
                    </div>
                    <span className="stats-bar-count">{formatCurrency(c.costPerWear)}/次</span>
                  </div>
                ))}
              </div>
            </div>
          )
        })()}

        {(() => {
          const washCountMap = new Map<string, number>()
          for (const b of batches) {
            for (const cid of b.clothesIds) {
              washCountMap.set(cid, (washCountMap.get(cid) || 0) + 1)
            }
          }
          const lifeClothes = clothes
            .filter((c) => c.status === 'active' || c.status === 'idle')
            .map((c) => {
              const limits = c.materials
                .map((m) => WASH_LIFE_LIMITS[m])
                .filter((l): l is number => l !== undefined)
              if (limits.length === 0) return null
              const limit = Math.min(...limits)
              const current = washCountMap.get(c.id) || 0
              const percent = Math.min((current / limit) * 100, 100)
              return { ...c, washLifeLimit: limit, washLifeCurrent: current, washLifePercent: percent }
            })
            .filter((c): c is NonNullable<typeof c> => c !== null && c.washLifePercent >= 60)
            .sort((a, b) => b.washLifePercent - a.washLifePercent)
            .slice(0, 10)
          if (lifeClothes.length === 0) return null
          return (
            <div className="stats-section">
              <h2 className="stats-section__title">清洗寿命提醒 TOP 10</h2>
              <div className="stats-bars">
                {lifeClothes.map((c) => (
                  <div key={c.id} className="stats-bar-row">
                    <span className="stats-bar-label">{c.name}</span>
                    <div className="stats-bar-track">
                      <div
                        className="stats-bar-fill"
                        style={{
                          width: `${c.washLifePercent}%`,
                          backgroundColor: c.washLifePercent >= 100 ? 'var(--color-danger)' : c.washLifePercent >= 80 ? 'var(--color-warn)' : 'var(--color-primary)',
                        }}
                      />
                    </div>
                    <span className="stats-bar-count" style={{ color: c.washLifePercent >= 100 ? 'var(--color-danger)' : c.washLifePercent >= 80 ? 'var(--color-warn)' : 'var(--color-text-secondary)' }}>
                      {c.washLifeCurrent}/{c.washLifeLimit}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
        })()}
      </div>

      <div className="form-bottom-space" />
    </div>
  )
}

function BarChartSection({
  title,
  stats,
  showValue = false,
  isCurrency = false,
}: {
  title: string
  stats: BarStat[]
  showValue?: boolean
  isCurrency?: boolean
}) {
  if (stats.length === 0) return null
  const max = Math.max(...stats.map((s) => (showValue && s.value ? s.value : s.count)), 1)

  return (
    <div className="stats-section">
      <h2 className="stats-section__title">{title}</h2>
      <div className="stats-bars">
        {stats.map((s, i) => {
          const val = showValue && s.value ? s.value : s.count
          return (
            <div key={s.label} className="stats-bar-row">
              <span className="stats-bar-label">
                {CATEGORY_ICONS[s.label as keyof typeof CATEGORY_ICONS]
                  ? `${CATEGORY_ICONS[s.label as keyof typeof CATEGORY_ICONS]} `
                  : ''}
                {s.label}
              </span>
              <div className="stats-bar-track">
                <div
                  className="stats-bar-fill"
                  style={{
                    width: `${(val / max) * 100}%`,
                    backgroundColor: BAR_COLORS[i % BAR_COLORS.length],
                  }}
                />
              </div>
              <span className="stats-bar-count">
                {isCurrency ? formatCurrency(val) : showValue ? `${s.count}件 · ${formatCurrency(val)}` : s.count}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
