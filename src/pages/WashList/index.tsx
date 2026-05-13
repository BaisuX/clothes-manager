import { useNavigate } from 'react-router-dom'
import { useWashBatches } from '../../hooks/useWash'
import { useClothesList } from '../../hooks/useClothes'
import WashBatchCard from '../../components/WashBatchCard'
import EmptyState from '../../components/EmptyState'
import Icon from '../../components/Icon'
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
        <button className="btn-add btn-add--icon" onClick={() => navigate('/wash/new')}><Icon name="plus" size={14} /><span>洗衣</span></button>
      </div>

      <div className="page-content">
        {loading ? (
          <div className="loading">加载中...</div>
        ) : batches.length === 0 ? (
          <EmptyState
            icon={<Icon name="wash" size={56} />}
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
                onClick={() => navigate(`/wash/${batch.id}`)}
              />
            ))}
            <div className="list-footer">共 {batches.length} 条记录</div>
          </div>
        )}
      </div>
    </div>
  )
}
