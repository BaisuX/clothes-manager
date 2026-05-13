import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useOutfitSetDetail, useSaveOutfitSet, useDeleteOutfitSet } from '../../hooks/useOutfitSet'
import { useClothesList } from '../../hooks/useClothes'
import { useDictionary } from '../../contexts/DictionaryContext'
import type { OutfitSetFormData, OutfitScene, Season } from '../../types'
import { generateId } from '../../utils/id'
import Icon from '../../components/Icon'
import './index.css'

const SCENES: OutfitScene[] = ['上班', '休闲', '运动', '正式场合']

export default function OutfitSetFormPage() {
  const { id } = useParams<{ id: string }>()
  const { set: existingSet } = useOutfitSetDetail(id)
  const { save, saving } = useSaveOutfitSet()
  const { remove, deleting } = useDeleteOutfitSet()
  const { clothes } = useClothesList()
  const { dictionaries } = useDictionary()
  const navigate = useNavigate()

  const setId = id || generateId()

  const [form, setForm] = useState<OutfitSetFormData>({
    name: '',
    clothesIds: [],
    scene: '',
    seasonTags: [],
    minTemp: '',
    maxTemp: '',
  })
  const [search, setSearch] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  useEffect(() => {
    if (id && existingSet) {
      setForm({
        name: existingSet.name,
        clothesIds: existingSet.clothesIds,
        scene: existingSet.scene,
        seasonTags: existingSet.seasonTags,
        minTemp: existingSet.minTemp !== null ? String(existingSet.minTemp) : '',
        maxTemp: existingSet.maxTemp !== null ? String(existingSet.maxTemp) : '',
      })
    }
  }, [id, existingSet])

  const activeClothes = clothes.filter((c) => c.status === 'active')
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

  const toggleSeason = (season: Season) => {
    setForm((prev) => ({
      ...prev,
      seasonTags: prev.seasonTags.includes(season)
        ? prev.seasonTags.filter((s) => s !== season)
        : [...prev.seasonTags, season],
    }))
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      setErrors({ name: '请输入套装名称' })
      return
    }
    if (form.clothesIds.length === 0) {
      setErrors({ clothesIds: '请选择至少一件衣物' })
      return
    }

    try {
      await save(form, setId)
      navigate('/outfit-sets')
    } catch (e) {
      const message = e instanceof Error ? e.message : '保存失败'
      setErrors({ _form: message })
    }
  }

  const handleDelete = async () => {
    if (!id) return
    await remove(id)
    navigate('/outfit-sets')
  }

  const selectedClothes = form.clothesIds
    .map((cid) => clothes.find((c) => c.id === cid))
    .filter(Boolean)

  return (
    <div className="outfit-set-form-page">
      <div className="page-header">
        <button className="btn-back btn-back--icon" onClick={() => navigate(-1)}><Icon name="arrowLeft" size={16} /> 返回</button>
        <h1 className="page-title">{id ? '编辑套装' : '新建套装'}</h1>
        <div />
      </div>

      <div className="outfit-set-form-content">
        <div className="form-section">
          <label className="form-label">套装名称 *</label>
          <input
            type="text"
            className={`form-input ${errors.name ? 'form-input--error' : ''}`}
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="如：通勤套装 A"
          />
          {errors.name && <div className="form-error">{errors.name}</div>}
        </div>

        <div className="form-section">
          <label className="form-label">适用场景</label>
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

        <div className="form-section">
          <label className="form-label">适用季节</label>
          <div className="form-chips">
            {dictionaries.seasons.map((s) => (
              <span
                key={s}
                className={`form-chip ${form.seasonTags.includes(s as Season) ? 'form-chip--active' : ''}`}
                onClick={() => toggleSeason(s as Season)}
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="form-row">
          <div className="form-section form-section--half">
            <label className="form-label">最低温度</label>
            <input
              type="number"
              className="form-input"
              value={form.minTemp}
              onChange={(e) => setForm((prev) => ({ ...prev, minTemp: e.target.value }))}
              placeholder="°C"
            />
          </div>
          <div className="form-section form-section--half">
            <label className="form-label">最高温度</label>
            <input
              type="number"
              className="form-input"
              value={form.maxTemp}
              onChange={(e) => setForm((prev) => ({ ...prev, maxTemp: e.target.value }))}
              placeholder="°C"
            />
          </div>
        </div>

        <div className="form-section">
          <label className="form-label">选择衣物 *</label>
          {errors.clothesIds && <div className="form-error">{errors.clothesIds}</div>}

          <div className="outfit-set-form-search">
            <input
              type="text"
              className="form-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索衣物..."
            />
          </div>

          {selectedClothes.length > 0 && (
            <div className="outfit-set-form-selected">
              {selectedClothes.map((c) => c && (
                <span key={c.id} className="outfit-set-form-selected-tag">
                  {c.name}
                  <span className="outfit-set-form-selected-tag__remove" onClick={() => toggleClothes(c.id)}><Icon name="close" size={12} /></span>
                </span>
              ))}
            </div>
          )}

          <div className="outfit-set-form-clothes-list">
            {filteredClothes.map((c) => (
              <div
                key={c.id}
                className={`outfit-set-form-clothes-item ${form.clothesIds.includes(c.id) ? 'outfit-set-form-clothes-item--selected' : ''}`}
                onClick={() => toggleClothes(c.id)}
              >
                <span className="outfit-set-form-clothes-item__check">
                  {form.clothesIds.includes(c.id) && <Icon name="check" size={14} />}
                </span>
                <span className="outfit-set-form-clothes-item__name">{c.name}</span>
                <span className="outfit-set-form-clothes-item__category">{c.category}</span>
              </div>
            ))}
            {filteredClothes.length === 0 && (
              <div className="outfit-set-form-clothes-empty">没有找到衣物</div>
            )}
          </div>
        </div>

        <div className="form-actions">
          {errors._form && <div className="form-error form-error--block">{errors._form}</div>}
          <button className="btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? '保存中...' : '保存套装'}
          </button>
          {id && (
            <>
              {deleteConfirm ? (
                <div className="form-delete-confirm">
                  <span>确认删除？</span>
                  <button className="btn-danger" onClick={handleDelete} disabled={deleting}>确认</button>
                  <button className="btn-cancel" onClick={() => setDeleteConfirm(false)}>取消</button>
                </div>
              ) : (
                <button className="btn-delete-outline" onClick={() => setDeleteConfirm(true)}>删除此套装</button>
              )}
            </>
          )}
        </div>
      </div>

      <div className="form-bottom-space" />
    </div>
  )
}
