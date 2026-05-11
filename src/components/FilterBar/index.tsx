import type { ClothesCategory, Season } from '../../types'
import { useDictionary } from '../../contexts/DictionaryContext'
import Icon from '../Icon'
import './index.css'

interface Props {
  search: string
  onSearchChange: (v: string) => void
  category: ClothesCategory | ''
  onCategoryChange: (v: ClothesCategory | '') => void
  season: Season | ''
  onSeasonChange: (v: Season | '') => void
  status: string
  onStatusChange: (v: string) => void
  storageLocation: string
  onStorageLocationChange: (v: string) => void
}

export default function FilterBar({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  season,
  onSeasonChange,
  status,
  onStatusChange,
  storageLocation,
  onStorageLocationChange,
}: Props) {
  const { dictionaries } = useDictionary()

  return (
    <div className="filter-bar">
      <div className="filter-bar__search">
        <span className="filter-bar__search-icon"><Icon name="search" size={16} /></span>
        <input
          type="text"
          placeholder="搜索衣物..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="filter-bar__input"
        />
        {search && (
          <span className="filter-bar__clear" onClick={() => onSearchChange('')}><Icon name="close" size={14} /></span>
        )}
      </div>
      <div className="filter-bar__selects">
        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value as ClothesCategory | '')}
          className="filter-bar__select"
        >
          <option value="">全部品类</option>
          {dictionaries.categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={season}
          onChange={(e) => onSeasonChange(e.target.value as Season | '')}
          className="filter-bar__select"
        >
          <option value="">全部季节</option>
          {dictionaries.seasons.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          className="filter-bar__select"
        >
          <option value="">全部状态</option>
          <option value="active">使用中</option>
          <option value="idle">闲置</option>
          <option value="discarded">已淘汰</option>
          <option value="donated">已捐赠/转卖</option>
        </select>
        <select
          value={storageLocation}
          onChange={(e) => onStorageLocationChange(e.target.value)}
          className="filter-bar__select"
        >
          <option value="">全部位置</option>
          {dictionaries.storageLocations.map((loc) => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>
      </div>
    </div>
  )
}
