import { useNavigate } from 'react-router-dom'
import { useOutfitList } from '../../hooks/useOutfit'
import { useClothesList } from '../../hooks/useClothes'
import { useWeather } from '../../contexts/WeatherContext'
import { getWeatherIcon } from '../../services/weatherService'
import { recommendOutfitSets } from '../../utils/recommendations'
import { useOutfitSetList } from '../../hooks/useOutfitSet'
import { formatDate } from '../../utils/dateUtils'
import { CATEGORY_ICONS } from '../../utils/constants'
import Icon from '../../components/Icon'
import EmptyState from '../../components/EmptyState'
import './index.css'

export default function OutfitsPage() {
  const { outfits, loading } = useOutfitList()
  const { clothes } = useClothesList()
  const { sets } = useOutfitSetList()
  const { weather, loading: weatherLoading, setCity } = useWeather()
  const navigate = useNavigate()

  const clothesMap = new Map(clothes.map((c) => [c.id, c]))
  const recommendedSets = recommendOutfitSets(sets, weather)

  const todayOutfits = outfits.filter((o) => o.date === new Date().toISOString().slice(0, 10))

  const handleSetCity = async () => {
    const city = prompt('请输入城市名称（如：北京）')
    if (city?.trim()) {
      await setCity(city.trim())
    }
  }

  if (loading) {
    return (
      <div className="outfits-page">
        <div className="page-header"><h1 className="page-title">穿搭</h1></div>
        <div className="loading">加载中...</div>
      </div>
    )
  }

  return (
    <div className="outfits-page">
      <div className="page-header">
        <h1 className="page-title">穿搭</h1>
        <div className="outfits-header__actions">
          <button className="btn-icon" onClick={() => navigate('/outfit-sets')}><Icon name="outfit" size={16} /> 套装</button>
          <button className="btn-icon" onClick={() => navigate('/outfit-calendar')}><Icon name="calendar" size={16} /> 日历</button>
        </div>
      </div>

      <div className="outfits-content">
        <div className="outfits-weather" onClick={handleSetCity}>
          {weatherLoading ? (
            <div className="outfits-weather__loading">天气加载中...</div>
          ) : weather ? (
            <>
              <div className="outfits-weather__icon"><Icon name={getWeatherIcon(weather.weather)} size={34} /></div>
              <div className="outfits-weather__info">
                <div className="outfits-weather__temp">{weather.temperature}°C</div>
                <div className="outfits-weather__desc">{weather.city} · {weather.weather}</div>
              </div>
              <div className="outfits-weather__hint">点击切换城市</div>
            </>
          ) : (
            <div className="outfits-weather__empty">点击设置城市获取天气</div>
          )}
        </div>

        {recommendedSets.length > 0 && (
          <div className="outfits-section">
            <h2 className="outfits-section__title">今日推荐搭配</h2>
            <div className="outfits-recommend-list">
              {recommendedSets.map((set) => (
                <div key={set.id} className="outfits-recommend-card" onClick={() => navigate(`/outfits/new?setId=${set.id}`)}>
                  <div className="outfits-recommend-card__name">{set.name}</div>
                  <div className="outfits-recommend-card__clothes">
                    {set.clothesIds.map((cid) => {
                      const c = clothesMap.get(cid)
                      return c ? (
                        <span key={cid} className="outfits-recommend-card__tag">
                          {CATEGORY_ICONS[c.category] && <Icon name={CATEGORY_ICONS[c.category]} size={14} />} {c.name}
                        </span>
                      ) : null
                    })}
                  </div>
                  <div className="outfits-recommend-card__action"><span>一键记录</span><Icon name="chevronRight" size={14} /></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {todayOutfits.length > 0 && (
          <div className="outfits-section">
            <h2 className="outfits-section__title">今日穿搭</h2>
            {todayOutfits.map((outfit) => (
              <div key={outfit.id} className="outfits-today-card" onClick={() => navigate(`/outfits/${outfit.id}/edit`)}>
                <div className="outfits-today-card__clothes">
                  {outfit.clothesIds.map((cid) => {
                    const c = clothesMap.get(cid)
                    return c ? (
                      <span key={cid} className="outfits-today-card__tag">
                        <Icon name={CATEGORY_ICONS[c.category]} size={14} /> {c.name}
                      </span>
                    ) : null
                  })}
                </div>
                {outfit.scene && <div className="outfits-today-card__scene">{outfit.scene}</div>}
                {outfit.notes && <div className="outfits-today-card__notes">{outfit.notes}</div>}
                <div className="outfits-today-card__edit"><span>点击编辑</span><Icon name="chevronRight" size={14} /></div>
              </div>
            ))}
          </div>
        )}

        <div className="outfits-section">
          <div className="outfits-section__header">
            <h2 className="outfits-section__title">穿搭记录</h2>
            <button className="btn-add-small btn-add-small--icon" onClick={() => navigate('/outfits/new')}>
              <Icon name="plus" size={14} />
              <span>记录穿搭</span>
            </button>
          </div>
          {outfits.length === 0 ? (
            <EmptyState icon={<Icon name="outfit" size={48} />} title="暂无穿搭记录" description="记录每天的穿搭，追踪穿着频率" />
          ) : (
            <div className="outfits-history-list">
              {outfits.slice(0, 20).map((outfit) => (
                <div key={outfit.id} className="outfits-history-item" onClick={() => navigate(`/outfits/${outfit.id}/edit`)}>
                  <div className="outfits-history-item__date">{formatDate(outfit.date)}</div>
                  <div className="outfits-history-item__clothes">
                    {outfit.clothesIds.map((cid) => {
                      const c = clothesMap.get(cid)
                      return c ? (
                        <span key={cid} className="outfits-history-item__tag">
                          <Icon name={CATEGORY_ICONS[c.category]} size={14} /> {c.name}
                        </span>
                      ) : null
                    })}
                  </div>
                    {outfit.weather && (
                      <div className="outfits-history-item__weather">
                        <Icon name={getWeatherIcon(outfit.weather.weather)} size={14} /> {outfit.weather.temperature}°C
                      </div>
                    )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="form-bottom-space" />
    </div>
  )
}
