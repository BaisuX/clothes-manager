import { useNavigate } from 'react-router-dom'
import { useOutfitSetList } from '../../hooks/useOutfitSet'
import { useClothesList } from '../../hooks/useClothes'
import { CATEGORY_ICONS } from '../../utils/constants'
import Icon from '../../components/Icon'
import EmptyState from '../../components/EmptyState'
import './index.css'

export default function OutfitSetsPage() {
  const { sets, loading } = useOutfitSetList()
  const { clothes } = useClothesList()
  const navigate = useNavigate()

  const clothesMap = new Map(clothes.map((c) => [c.id, c]))

  if (loading) {
    return (
      <div className="outfit-sets-page">
        <div className="page-header">
          <button className="btn-back btn-back--icon" onClick={() => navigate(-1)}><Icon name="arrowLeft" size={16} /> 返回</button>
          <h1 className="page-title">搭配套装</h1>
          <div />
        </div>
        <div className="loading">加载中...</div>
      </div>
    )
  }

  return (
    <div className="outfit-sets-page">
      <div className="page-header">
        <button className="btn-back btn-back--icon" onClick={() => navigate(-1)}><Icon name="arrowLeft" size={16} /> 返回</button>
        <h1 className="page-title">搭配套装</h1>
        <button className="btn-add-small btn-add-small--icon" onClick={() => navigate('/outfit-sets/new')}><Icon name="plus" size={14} /><span>新建</span></button>
      </div>

      <div className="outfit-sets-content">
        {sets.length === 0 ? (
          <EmptyState icon={<Icon name="outfit" size={48} />} title="暂无搭配套装" description="创建套装，一键记录穿搭" />
        ) : (
          <div className="outfit-sets-list">
            {sets.map((set) => (
              <div
                key={set.id}
                className="outfit-set-card"
                onClick={() => navigate(`/outfit-sets/${set.id}/edit`)}
              >
                <div className="outfit-set-card__header">
                  <span className="outfit-set-card__name">{set.name}</span>
                  {set.scene && <span className="outfit-set-card__scene">{set.scene}</span>}
                </div>
                <div className="outfit-set-card__clothes">
                  {set.clothesIds.map((cid) => {
                    const c = clothesMap.get(cid)
                    return c ? (
                      <span key={cid} className="outfit-set-card__tag">
                        <Icon name={CATEGORY_ICONS[c.category]} size={14} /> {c.name}
                      </span>
                    ) : null
                  })}
                </div>
                <div className="outfit-set-card__meta">
                  {set.seasonTags.length > 0 && (
                    <span className="outfit-set-card__season">{set.seasonTags.join('/')}</span>
                  )}
                  {(set.minTemp !== null || set.maxTemp !== null) && (
                    <span className="outfit-set-card__temp">
                      {set.minTemp !== null ? `${set.minTemp}°` : '?'} ~ {set.maxTemp !== null ? `${set.maxTemp}°` : '?'}
                    </span>
                  )}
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
