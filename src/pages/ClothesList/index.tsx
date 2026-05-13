import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import FilterBar from '../../components/FilterBar'
import ClothCard from '../../components/ClothCard'
import EmptyState from '../../components/EmptyState'
import Icon from '../../components/Icon'
import { useClothesList } from '../../hooks/useClothes'
import type { ClothesCategory, Season } from '../../types'
import './index.css'

export default function ClothesListPage() {
  const { clothes, loading, reload } = useClothesList()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<ClothesCategory | ''>('')
  const [season, setSeason] = useState<Season | ''>('')
  const [status, setStatus] = useState('')
  const [storageLocation, setStorageLocation] = useState('')

  useEffect(() => {
    reload()
  }, [reload])

  const filtered = useMemo(() => {
    return clothes.filter((c) => {
      if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.brand.toLowerCase().includes(search.toLowerCase())) {
        return false
      }
      if (category && c.category !== category) return false
      if (season && !c.seasons.includes(season)) return false
      if (status && c.status !== status) return false
      if (storageLocation && c.storageLocation !== storageLocation) return false
      return true
    })
  }, [clothes, search, category, season, status, storageLocation])

  return (
    <div className="clothes-list-page">
      <div className="page-header">
        <h1 className="page-title">我的衣物</h1>
        <button className="btn-add btn-add--icon" onClick={() => navigate('/clothes/new')}><Icon name="plus" size={14} /><span>添加</span></button>
      </div>
      <FilterBar
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        season={season}
        onSeasonChange={setSeason}
        status={status}
        onStatusChange={setStatus}
        storageLocation={storageLocation}
        onStorageLocationChange={setStorageLocation}
      />
      <div className="page-content">
        {loading ? (
          <div className="loading">加载中...</div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Icon name="clothes" size={48} />}
            title="还没有衣物"
            description="点击右上角添加你的第一件衣物吧"
          />
        ) : (
          <div className="cloth-list">
            {filtered.map((c) => (
              <ClothCard key={c.id} clothes={c} />
            ))}
            <div className="list-footer">共 {filtered.length} 件衣物</div>
          </div>
        )}
      </div>
    </div>
  )
}
