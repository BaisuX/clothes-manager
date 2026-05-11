import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClothesList } from '../../hooks/useClothes'
import { useSaveWashBatch } from '../../hooks/useWash'
import { useDictionary } from '../../contexts/DictionaryContext'
import { todayStr } from '../../utils/dateUtils'
import type { WashBatchFormData, WashMethod } from '../../types'
import { updateLastWashDate } from '../../services/clothesService'
import Icon from '../../components/Icon'
import './index.css'

export default function WashFormPage() {
  const { clothes, loading } = useClothesList()
  const { save, saving } = useSaveWashBatch()
  const navigate = useNavigate()
  const { dictionaries } = useDictionary()

  const [form, setForm] = useState<WashBatchFormData>({
    clothesIds: [],
    washDate: todayStr(),
    washMethod: '机洗',
    waterTemperature: '',
    usedFabricSoftener: false,
    dried: false,
    duration: '',
    notes: '',
  })

  const [search, setSearch] = useState('')

  const activeClothes = useMemo(() => {
    return clothes.filter((c) => c.status === 'active' || c.status === 'idle')
  }, [clothes])

  const filteredClothes = useMemo(() => {
    if (!search) return activeClothes
    return activeClothes.filter((c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.brand.toLowerCase().includes(search.toLowerCase())
    )
  }, [activeClothes, search])

  const toggleClothes = (id: string) => {
    setForm((prev) => ({
      ...prev,
      clothesIds: prev.clothesIds.includes(id)
        ? prev.clothesIds.filter((cid) => cid !== id)
        : [...prev.clothesIds, id],
    }))
  }

  const selectAll = () => {
    if (form.clothesIds.length === filteredClothes.length) {
      setForm((prev) => ({ ...prev, clothesIds: [] }))
    } else {
      setForm((prev) => ({ ...prev, clothesIds: filteredClothes.map((c) => c.id) }))
    }
  }

  const handleSubmit = async () => {
    if (form.clothesIds.length === 0) return
    await save(form)
    for (const cid of form.clothesIds) {
      await updateLastWashDate(cid, form.washDate)
    }
    navigate('/wash')
  }

  return (
    <div className="wash-form-page">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate(-1)}>← 返回</button>
        <h1 className="page-title">记录洗衣</h1>
        <div />
      </div>

      <div className="form-section">
        <label className="form-label">清洗日期</label>
        <input
          type="date"
          className="form-input"
          value={form.washDate}
          onChange={(e) => setForm((prev) => ({ ...prev, washDate: e.target.value }))}
          max={todayStr()}
        />
      </div>

      <div className="form-section">
        <label className="form-label">清洗方式</label>
        <div className="form-chips">
          {dictionaries.washMethods.map((m) => (
            <span
              key={m}
              className={`form-chip ${form.washMethod === m ? 'form-chip--active' : ''}`}
              onClick={() => setForm((prev) => ({ ...prev, washMethod: m as WashMethod }))}
            >
              {m}
            </span>
          ))}
        </div>
      </div>

      <div className="form-row">
        <div className="form-section form-section--half">
          <label className="form-label">水温</label>
          <div className="form-chips">
            {['', '冷水', '温水', '热水'].map((t) => (
              <span
                key={t}
                className={`form-chip form-chip--small ${form.waterTemperature === t ? 'form-chip--active' : ''}`}
                onClick={() => setForm((prev) => ({ ...prev, waterTemperature: t }))}
              >
                {t || '不限'}
              </span>
            ))}
          </div>
        </div>
        <div className="form-section form-section--half">
          <label className="form-label">时长（分钟）</label>
          <input
            type="number"
            className="form-input"
            value={form.duration}
            onChange={(e) => setForm((prev) => ({ ...prev, duration: e.target.value }))}
            placeholder="可选"
            min="0"
          />
        </div>
      </div>

      <div className="form-section">
        <div className="form-toggles">
          <label className="form-toggle">
            <input
              type="checkbox"
              checked={form.usedFabricSoftener}
              onChange={(e) => setForm((prev) => ({ ...prev, usedFabricSoftener: e.target.checked }))}
            />
            <span>使用了柔顺剂</span>
          </label>
          <label className="form-toggle">
            <input
              type="checkbox"
              checked={form.dried}
              onChange={(e) => setForm((prev) => ({ ...prev, dried: e.target.checked }))}
            />
            <span>烘干</span>
          </label>
        </div>
      </div>

      <div className="form-section">
        <label className="form-label">选择衣物 ({form.clothesIds.length} 件已选)</label>
        <div className="filter-bar__search" style={{ marginBottom: 10 }}>
          <span className="filter-bar__search-icon"><Icon name="search" size={16} /></span>
          <input
            type="text"
            className="filter-bar__input"
            placeholder="搜索衣物..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {loading ? (
          <div className="loading">加载中...</div>
        ) : (
          <>
            <div className="select-all-row">
              <button className="btn-text" onClick={selectAll}>
                {form.clothesIds.length === filteredClothes.length && filteredClothes.length > 0 ? '取消全选' : '全选'}
              </button>
            </div>
            <div className="wash-cloth-selector">
              {filteredClothes.map((c) => (
                <div
                  key={c.id}
                  className={`wash-cloth-option ${form.clothesIds.includes(c.id) ? 'wash-cloth-option--selected' : ''}`}
                  onClick={() => toggleClothes(c.id)}
                >
                  <span className="wash-cloth-check">{form.clothesIds.includes(c.id) ? <Icon name="check" size={16} /> : <Icon name="square" size={16} />}</span>
                  <span className="wash-cloth-name">{c.name}</span>
                </div>
              ))}
              {filteredClothes.length === 0 && (
                <div className="detail-empty">没有可选的衣物</div>
              )}
            </div>
          </>
        )}
      </div>

      <div className="form-section">
        <label className="form-label">备注</label>
        <textarea
          className="form-textarea"
          value={form.notes}
          onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
          placeholder="如：白色衣物单独洗、发现轻微褪色等"
          rows={2}
        />
      </div>

      <div className="form-actions">
        <button
          className="btn-primary"
          onClick={handleSubmit}
          disabled={saving || form.clothesIds.length === 0}
        >
          {saving ? '保存中...' : `记录洗衣 (${form.clothesIds.length}件)`}
        </button>
      </div>
    </div>
  )
}
