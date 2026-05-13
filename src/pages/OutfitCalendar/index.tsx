import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useOutfitList } from '../../hooks/useOutfit'
import { useClothesList } from '../../hooks/useClothes'
import { getWeatherIcon } from '../../services/weatherService'
import { CATEGORY_ICONS } from '../../utils/constants'
import Icon from '../../components/Icon'
import './index.css'

export default function OutfitCalendarPage() {
  const { outfits, loading } = useOutfitList()
  const { clothes } = useClothesList()
  const navigate = useNavigate()

  const [currentDate, setCurrentDate] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })

  const clothesMap = new Map(clothes.map((c) => [c.id, c]))

  const outfitMap = useMemo(() => {
    const map = new Map<string, typeof outfits>()
    for (const outfit of outfits) {
      const existing = map.get(outfit.date) || []
      map.set(outfit.date, [...existing, outfit])
    }
    return map
  }, [outfits])

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDayOfWeek = new Date(year, month, 1).getDay()

  const days = useMemo(() => {
    const result: (number | null)[] = []
    for (let i = 0; i < firstDayOfWeek; i++) {
      result.push(null)
    }
    for (let d = 1; d <= daysInMonth; d++) {
      result.push(d)
    }
    return result
  }, [firstDayOfWeek, daysInMonth])

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  const formatDateKey = (day: number) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  }

  const todayStr = new Date().toISOString().slice(0, 10)

  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  const selectedOutfits = selectedDate ? outfitMap.get(selectedDate) || [] : []

  if (loading) {
    return (
      <div className="outfit-calendar-page">
        <div className="page-header">
          <button className="btn-back btn-back--icon" onClick={() => navigate(-1)}><Icon name="arrowLeft" size={16} /> 返回</button>
          <h1 className="page-title">穿搭日历</h1>
          <div />
        </div>
        <div className="loading">加载中...</div>
      </div>
    )
  }

  return (
    <div className="outfit-calendar-page">
      <div className="page-header">
        <button className="btn-back btn-back--icon" onClick={() => navigate(-1)}><Icon name="arrowLeft" size={16} /> 返回</button>
        <h1 className="page-title">穿搭日历</h1>
        <div />
      </div>

      <div className="outfit-calendar-content">
        <div className="outfit-calendar-nav">
          <button className="outfit-calendar-nav__btn" onClick={prevMonth}><Icon name="chevronLeft" size={16} /></button>
          <span className="outfit-calendar-nav__title">{year}年{month + 1}月</span>
          <button className="outfit-calendar-nav__btn" onClick={nextMonth}><Icon name="chevronRight" size={16} /></button>
        </div>

        <div className="outfit-calendar-weekdays">
          {['日', '一', '二', '三', '四', '五', '六'].map((d) => (
            <div key={d} className="outfit-calendar-weekday">{d}</div>
          ))}
        </div>

        <div className="outfit-calendar-grid">
          {days.map((day, i) => {
            if (day === null) {
              return <div key={`empty-${i}`} className="outfit-calendar-day outfit-calendar-day--empty" />
            }
            const dateKey = formatDateKey(day)
            const dayOutfits = outfitMap.get(dateKey)
            const isToday = dateKey === todayStr
            const isSelected = dateKey === selectedDate

            return (
              <div
                key={dateKey}
                className={`outfit-calendar-day ${isToday ? 'outfit-calendar-day--today' : ''} ${isSelected ? 'outfit-calendar-day--selected' : ''} ${dayOutfits ? 'outfit-calendar-day--has-outfit' : ''}`}
                onClick={() => setSelectedDate(isSelected ? null : dateKey)}
              >
                <span className="outfit-calendar-day__number">{day}</span>
                {dayOutfits && (
                  <div className="outfit-calendar-day__dots">
                    {dayOutfits.slice(0, 3).map((_, idx) => (
                      <span key={idx} className="outfit-calendar-day__dot" />
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {selectedDate && (
          <div className="outfit-calendar-detail">
            <div className="outfit-calendar-detail__header">
              <span className="outfit-calendar-detail__date">{selectedDate}</span>
              <button className="btn-add-small btn-add-small--icon" onClick={() => navigate(`/outfits/new?date=${selectedDate}`)}><Icon name="plus" size={14} /><span>记录</span></button>
            </div>

            {selectedOutfits.length === 0 ? (
              <div className="outfit-calendar-detail__empty">当日无穿搭记录</div>
            ) : (
              selectedOutfits.map((outfit) => (
                <div key={outfit.id} className="outfit-calendar-detail__card" onClick={() => navigate(`/outfits/${outfit.id}/edit`)}>
                  <div className="outfit-calendar-detail__clothes">
                    {outfit.clothesIds.map((cid) => {
                      const c = clothesMap.get(cid)
                      return c ? (
                        <span key={cid} className="outfit-calendar-detail__tag">
                          <Icon name={CATEGORY_ICONS[c.category]} size={14} /> {c.name}
                        </span>
                      ) : null
                    })}
                  </div>
                  {outfit.weather && (
                    <div className="outfit-calendar-detail__weather">
                      <Icon name={getWeatherIcon(outfit.weather.weather)} size={14} /> {outfit.weather.temperature}°C · {outfit.weather.weather}
                    </div>
                  )}
                  {outfit.scene && <div className="outfit-calendar-detail__scene">{outfit.scene}</div>}
                  <div className="outfit-calendar-detail__edit"><span>点击编辑</span><Icon name="chevronRight" size={14} /></div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <div className="form-bottom-space" />
    </div>
  )
}
