import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams, useParams } from 'react-router-dom'
import { useSaveOutfit, useDeleteOutfit, useOutfitDetail } from '../../hooks/useOutfit'
import { useClothesList } from '../../hooks/useClothes'
import { useOutfitSetList } from '../../hooks/useOutfitSet'
import { useWeather } from '../../contexts/WeatherContext'
import type { OutfitFormData, OutfitScene } from '../../types'
import { todayStr } from '../../utils/dateUtils'
import { uploadImage } from '../../services/imageService'
import { incrementWearCount } from '../../services/clothesService'
import { getWeatherIcon } from '../../services/weatherService'
import { generateId } from '../../utils/id'
import Icon from '../../components/Icon'
import './index.css'

const SCENES: OutfitScene[] = ['上班', '休闲', '运动', '正式场合']

export default function OutfitFormPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const setId = searchParams.get('setId') || undefined
  const dateParam = searchParams.get('date') || undefined

  const { clothes } = useClothesList()
  const { sets } = useOutfitSetList()
  const { weather } = useWeather()
  const { save, saving } = useSaveOutfit()
  const { remove, deleting } = useDeleteOutfit()
  const { outfit: existingOutfit } = useOutfitDetail(id)
  const navigate = useNavigate()

  const outfitId = id || generateId()
  const isEditing = !!id

  const [form, setForm] = useState<OutfitFormData>({
    clothesIds: [],
    date: dateParam || todayStr(),
    weather: weather || null,
    scene: '',
    image: '',
    notes: '',
  })
  const [originalClothesIds, setOriginalClothesIds] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [uploading, setUploading] = useState(false)
  const formInitialized = useRef(false)

  useEffect(() => {
    if (isEditing && existingOutfit && !formInitialized.current) {
      formInitialized.current = true
      setForm({
        clothesIds: existingOutfit.clothesIds,
        date: existingOutfit.date,
        weather: existingOutfit.weather,
        scene: existingOutfit.scene,
        image: existingOutfit.image,
        notes: existingOutfit.notes,
      })
      setOriginalClothesIds(existingOutfit.clothesIds)
    }
  }, [isEditing, existingOutfit])

  useEffect(() => {
    if (!isEditing && setId) {
      const set = sets.find((s) => s.id === setId)
      if (set) {
        setForm((prev) => ({
          ...prev,
          clothesIds: set.clothesIds,
          scene: set.scene || '',
        }))
      }
    }
  }, [isEditing, setId, sets])

  useEffect(() => {
    if (!isEditing && weather) {
      setForm((prev) => ({ ...prev, weather }))
    }
  }, [isEditing, weather])

  const activeClothes = clothes.filter((c) => c.status === 'active' || c.status === 'idle')

  const filteredClothes = activeClothes.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.brand.toLowerCase().includes(search.toLowerCase())
  )

  const toggleClothes = (clothId: string) => {
    setForm((prev) => ({
      ...prev,
      clothesIds: prev.clothesIds.includes(clothId)
        ? prev.clothesIds.filter((id) => id !== clothId)
        : [...prev.clothesIds, clothId],
    }))
  }

  const selectAll = () => {
    setForm((prev) => ({
      ...prev,
      clothesIds: filteredClothes.map((c) => c.id),
    }))
  }

  const deselectAll = () => {
    setForm((prev) => ({ ...prev, clothesIds: [] }))
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const url = await uploadImage(file, outfitId)
      setForm((prev) => ({ ...prev, image: url }))
    } catch (err) {
      console.error('图片上传失败:', err)
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async () => {
    if (form.clothesIds.length === 0) {
      setErrors({ clothesIds: '请选择至少一件衣物' })
      return
    }

    try {
      await save(form, outfitId)
      const newClothesIds = isEditing
        ? form.clothesIds.filter((cid) => !originalClothesIds.includes(cid))
        : form.clothesIds
      for (const cid of newClothesIds) {
        await incrementWearCount(cid, form.date)
      }
      navigate('/outfits')
    } catch (e) {
      const message = e instanceof Error ? e.message : '保存失败'
      setErrors({ _form: message })
    }
  }

  const handleDelete = async () => {
    if (!id) return
    await remove(id)
    navigate('/outfits')
  }

  const selectedClothes = form.clothesIds
    .map((cid) => clothes.find((c) => c.id === cid))
    .filter(Boolean)

  return (
    <div className="outfit-form-page">
      <div className="page-header">
        <button className="btn-back btn-back--icon" onClick={() => navigate(-1)}><Icon name="arrowLeft" size={16} /> 返回</button>
        <h1 className="page-title">{isEditing ? '编辑穿搭' : '记录穿搭'}</h1>
        <div />
      </div>

      <div className="outfit-form-content">
        <div className="form-section">
          <label className="form-label">日期</label>
          <input
            type="date"
            className="form-input"
            value={form.date}
            onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
            max={todayStr()}
          />
        </div>

        <div className="form-section">
          <label className="form-label">场景</label>
          <div className="form-chips">
            {SCENES.map((scene) => (
              <span
                key={scene}
                className={`form-chip ${form.scene === scene ? 'form-chip--active' : ''}`}
                onClick={() => setForm((prev) => ({ ...prev, scene: prev.scene === scene ? '' : scene }))}
              >
                {scene}
              </span>
            ))}
          </div>
        </div>

        {form.weather && (
          <div className="outfit-form-weather">
            <span><Icon name={getWeatherIcon(form.weather.weather)} size={16} /> {form.weather.city} · {form.weather.temperature}°C · {form.weather.weather}</span>
          </div>
        )}

        <div className="form-section">
          <label className="form-label">穿搭照片（可选）</label>
          {form.image ? (
            <div className="outfit-form-image">
              <img src={form.image} alt="穿搭照片" />
              <span className="outfit-form-image__remove" onClick={() => setForm((prev) => ({ ...prev, image: '' }))}><Icon name="close" size={14} /></span>
            </div>
          ) : (
            <label className={`form-image-upload ${uploading ? 'form-image-upload--loading' : ''}`}>
              <input type="file" accept="image/*" onChange={handleImageUpload} hidden disabled={uploading} />
              <span>{uploading ? '...' : <Icon name="plus" size={18} />}</span>
            </label>
          )}
        </div>

        <div className="form-section">
          <label className="form-label">选择衣物 *</label>
          {errors.clothesIds && <div className="form-error">{errors.clothesIds}</div>}

          <div className="outfit-form-select-actions">
            <button className="btn-text" onClick={selectAll}>全选</button>
            <button className="btn-text" onClick={deselectAll}>取消全选</button>
            <span className="outfit-form-selected-count">
              已选 {form.clothesIds.length} 件
            </span>
          </div>

          <div className="outfit-form-search">
            <input
              type="text"
              className="form-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索衣物..."
            />
          </div>

          {selectedClothes.length > 0 && (
            <div className="outfit-form-selected">
              {selectedClothes.map((c) => c && (
                <span key={c.id} className="outfit-form-selected-tag">
                  {c.name}
                  <span className="outfit-form-selected-tag__remove" onClick={() => toggleClothes(c.id)}><Icon name="close" size={12} /></span>
                </span>
              ))}
            </div>
          )}

          <div className="outfit-form-clothes-list">
            {filteredClothes.map((c) => (
              <div
                key={c.id}
                className={`outfit-form-clothes-item ${form.clothesIds.includes(c.id) ? 'outfit-form-clothes-item--selected' : ''}`}
                onClick={() => toggleClothes(c.id)}
              >
                <span className="outfit-form-clothes-item__check">
                  {form.clothesIds.includes(c.id) && <Icon name="check" size={14} />}
                </span>
                <span className="outfit-form-clothes-item__name">{c.name}</span>
                <span className="outfit-form-clothes-item__category">{c.category}</span>
              </div>
            ))}
            {filteredClothes.length === 0 && (
              <div className="outfit-form-clothes-empty">没有找到衣物</div>
            )}
          </div>
        </div>

        <div className="form-section">
          <label className="form-label">备注</label>
          <textarea
            className="form-textarea"
            value={form.notes}
            onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
            placeholder="记录今天的穿搭感受..."
            rows={2}
          />
        </div>

        <div className="form-actions">
          {errors._form && <div className="form-error form-error--block">{errors._form}</div>}
          <button className="btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? '保存中...' : '保存穿搭'}
          </button>
          {id && (
            <button className="btn-delete-outline" onClick={handleDelete} disabled={deleting}>
              删除此记录
            </button>
          )}
        </div>
      </div>

      <div className="form-bottom-space" />
    </div>
  )
}
