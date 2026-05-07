import { useNavigate } from 'react-router-dom'
import { useWashBatches } from '../../hooks/useWash'
import { useClothesList } from '../../hooks/useClothes'
import WashBatchCard from '../../components/WashBatchCard'
import EmptyState from '../../components/EmptyState'
import { useEffect } from 'react'
import './index.css'

export default function WashListPage() {
  const { batches, loading, reload } = useWashBatches()
  const { clothes, reload: reloadClothes } = useClothesList()
  const navigate = useNavigate()

  useEffect(() => {
    reload()
    reloadClothes()
  }, [reload, reloadClothes])

  const getClothNames = (ids: string[]) => {
    return ids
      .map((id) => clothes.find((c) => c.id === id))
      .filter(Boolean)
      .map((c) => c!.name)
  }

  return (
    <div className="wash-list-page">
      <div className="page-header">
        <h1 className="page-title">清洗记录</h1>
        <button className="btn-add" onClick={() => navigate('/wash/new')}>+ 洗衣</button>
      </div>

      <div className="page-content">
        {loading ? (
          <div className="loading">加载中...</div>
        ) : batches.length === 0 ? (
          <EmptyState
            icon={<img src="/icons/wash.svg" alt="清洗" className="empty-state__icon-svg" />}
            title="还没有清洗记录"
            description="点击右上角记录你的第一次洗衣吧"
          />
        ) : (
          <div>
            {batches.map((batch) => (
              <WashBatchCard
                key={batch.id}
                batch={batch}
                clothNames={getClothNames(batch.clothesIds)}
              />
            ))}
            <div className="list-footer">共 {batches.length} 条记录</div>
          </div>
        )}
      </div>
    </div>
  )
}
