import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useClothesDetail, useSaveClothes, useDeleteClothes } from '../../hooks/useClothes'
import { useDictionary } from '../../contexts/DictionaryContext'
import type { ClothesFormData, WashRequirement } from '../../types'
import { validateClothesForm, type ValidationErrors } from '../../utils/validators'
import { todayStr } from '../../utils/dateUtils'
import { uploadBlob, compressImage, deleteImage, isStorageUrl } from '../../services/imageService'
import { DISCARD_REASONS } from '../../utils/constants'
import ImageCrop from '../../components/ImageCrop'
import Icon from '../../components/Icon'
import { generateId } from '../../utils/id'
import './index.css'

const emptyForm: ClothesFormData = {
  name: '',
  images: [],
  category: '上衣',
  brand: '',
  purchaseDate: '',
  purchasePrice: '',
  purchaseChannel: '',
  purchaseSource: '',
  color: '',
  size: '',
  materials: [],
  seasons: [],
  thickness: '',
  storageLocation: '',
  washRequirement: '',
  notes: '',
  status: 'active',
  discardDate: '',
  discardReason: '',
  resalePrice: '',
}

interface CropState {
  file: File
  objectUrl: string
  remaining: File[]
}

export default function ClothesFormPage() {
  const { id } = useParams<{ id: string }>()
  const { clothes } = useClothesDetail(id)
  const { save, saving } = useSaveClothes()
  const { remove, deleting } = useDeleteClothes()
  const navigate = useNavigate()
  const { dictionaries } = useDictionary()

  const [form, setForm] = useState<ClothesFormData>(emptyForm)
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [cropState, setCropState] = useState<CropState | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const clothesId = id || generateId()

  useEffect(() => {
    if (id && clothes) {
      setForm({
        name: clothes.name,
        images: clothes.images,
        category: clothes.category,
        brand: clothes.brand,
        purchaseDate: clothes.purchaseDate,
        purchasePrice: clothes.purchasePrice ? String(clothes.purchasePrice) : '',
        purchaseChannel: clothes.purchaseChannel,
        purchaseSource: clothes.purchaseSource || '',
        color: clothes.color,
        size: clothes.size,
        materials: clothes.materials,
        seasons: clothes.seasons,
        thickness: clothes.thickness,
        storageLocation: clothes.storageLocation,
        washRequirement: clothes.washRequirement,
        notes: clothes.notes,
        status: clothes.status,
        discardDate: clothes.discardDate || '',
        discardReason: clothes.discardReason || '',
        resalePrice: clothes.resalePrice ? String(clothes.resalePrice) : '',
      })
    }
  }, [id, clothes])

  const update = (field: keyof ClothesFormData, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const toggleArray = (field: 'materials' | 'seasons', value: string) => {
    setForm((prev) => {
      const arr = prev[field] as string[]
      const next = arr.includes(value) ? arr.filter((v: string) => v !== value) : [...arr, value]
      return { ...prev, [field]: next } as ClothesFormData
    })
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    const remaining = 5 - form.images.length
    if (remaining <= 0) return

    const fileList = Array.from(files).slice(0, remaining)
    const firstFile = fileList[0]
    const restFiles = fileList.slice(1)

    setCropState({
      file: firstFile,
      objectUrl: URL.createObjectURL(firstFile),
      remaining: restFiles,
    })

    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleCropConfirm = async (blob: Blob) => {
    if (!cropState) return
    setUploading(true)
    try {
      const url = await uploadBlob(blob, clothesId)
      setForm((prev) => ({ ...prev, images: [...prev.images, url] }))
      processNextFile()
    } catch (err) {
      console.error('图片上传失败:', err)
      setErrors({ _form: '图片上传失败，请重试' })
      setUploading(false)
    }
  }

  const handleCropUseOriginal = async () => {
    if (!cropState) return
    setUploading(true)
    try {
      const blob = await compressImage(cropState.file)
      const url = await uploadBlob(blob, clothesId)
      setForm((prev) => ({ ...prev, images: [...prev.images, url] }))
      processNextFile()
    } catch (err) {
      console.error('图片上传失败:', err)
      setErrors({ _form: '图片上传失败，请重试' })
      setUploading(false)
    }
  }

  const handleCropCancel = () => {
    if (cropState?.objectUrl) URL.revokeObjectURL(cropState.objectUrl)
    setCropState(null)
    setUploading(false)
  }

  const processNextFile = () => {
    if (cropState?.objectUrl) URL.revokeObjectURL(cropState.objectUrl)
    const next = cropState?.remaining
    if (next && next.length > 0) {
      const file = next[0]
      setCropState({
        file,
        objectUrl: URL.createObjectURL(file),
        remaining: next.slice(1),
      })
    } else {
      setCropState(null)
      setUploading(false)
    }
  }

  const removeImage = async (index: number) => {
    const url = form.images[index]
    setForm((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }))
    if (isStorageUrl(url)) {
      await deleteImage(url)
    }
  }

  const handleSubmit = async () => {
    const validationErrors = validateClothesForm(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    try {
      await save(form, id || clothesId)
      navigate('/clothes')
    } catch (e) {
      const message = e instanceof Error ? e.message : '保存失败'
      setErrors({ _form: message })
      console.error('保存失败:', e)
    }
  }

  const handleDelete = async () => {
    if (!id) return
    await remove(id)
    navigate('/clothes')
  }

  return (
    <div className="clothes-form-page">
      <div className="page-header">
        <button className="btn-back btn-back--icon" onClick={() => navigate(-1)}><Icon name="arrowLeft" size={16} /> 返回</button>
        <h1 className="page-title">{id ? '编辑衣物' : '添加衣物'}</h1>
        <div />
      </div>

      <div className="form-section">
        <label className="form-label">名称 *</label>
        <input
          type="text"
          className={`form-input ${errors.name ? 'form-input--error' : ''}`}
          value={form.name}
          onChange={(e) => update('name', e.target.value)}
          placeholder="如：优衣库白色T恤"
        />
        {errors.name && <div className="form-error">{errors.name}</div>}
      </div>

      <div className="form-section">
        <label className="form-label">图片（最多5张）</label>
        <div className="form-images">
          {form.images.map((img, i) => (
            <div key={i} className="form-image-item">
              <img src={img} alt="" />
              <span className="form-image-remove" onClick={() => removeImage(i)}><Icon name="close" size={14} /></span>
            </div>
          ))}
          {form.images.length < 5 && (
            <label className={`form-image-upload ${uploading ? 'form-image-upload--loading' : ''}`}>
              <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageUpload} hidden disabled={uploading || cropState !== null} />
              <span>{uploading ? '...' : <Icon name="plus" size={18} />}</span>
            </label>
          )}
        </div>
      </div>

      <div className="form-section">
        <label className="form-label">品类 *</label>
        <div className="form-chips">
          {dictionaries.categories.map((c) => (
            <span
              key={c}
              className={`form-chip ${form.category === c ? 'form-chip--active' : ''}`}
              onClick={() => update('category', c)}
            >
              {c}
            </span>
          ))}
        </div>
        {errors.category && <div className="form-error">{errors.category}</div>}
      </div>

      <div className="form-section">
        <label className="form-label">品牌</label>
        <input
          type="text"
          className="form-input"
          value={form.brand}
          onChange={(e) => update('brand', e.target.value)}
          placeholder="如：优衣库"
        />
      </div>

      <div className="form-row">
        <div className="form-section form-section--half">
          <label className="form-label">购买日期</label>
          <input
            type="date"
            className="form-input"
            value={form.purchaseDate}
            onChange={(e) => update('purchaseDate', e.target.value)}
            max={todayStr()}
          />
        </div>
        <div className="form-section form-section--half">
          <label className="form-label">购买价格</label>
          <input
            type="number"
            className={`form-input ${errors.purchasePrice ? 'form-input--error' : ''}`}
            value={form.purchasePrice}
            onChange={(e) => update('purchasePrice', e.target.value)}
            placeholder="¥"
            min="0"
            step="0.01"
          />
        </div>
      </div>

      <div className="form-section">
        <label className="form-label">购买渠道</label>
        <input
          type="text"
          className="form-input"
          value={form.purchaseChannel}
          onChange={(e) => update('purchaseChannel', e.target.value)}
          placeholder="如：天猫旗舰店"
        />
      </div>

      <div className="form-row">
        <div className="form-section form-section--half">
          <label className="form-label">颜色</label>
          <div className="form-chips form-chips--small">
            {dictionaries.colors.slice(0, 8).map((c) => (
              <span
                key={c}
                className={`form-chip form-chip--small ${form.color === c ? 'form-chip--active' : ''}`}
                onClick={() => update('color', form.color === c ? '' : c)}
              >
                {c}
              </span>
            ))}
          </div>
          <input
            type="text"
            className="form-input form-input--mt"
            value={form.color}
            onChange={(e) => update('color', e.target.value)}
            placeholder="自定义颜色"
          />
        </div>
        <div className="form-section form-section--half">
          <label className="form-label">尺码</label>
          <input
            type="text"
            className="form-input"
            value={form.size}
            onChange={(e) => update('size', e.target.value)}
            placeholder="如：L码"
          />
        </div>
      </div>

      <div className="form-section">
        <label className="form-label">材质 *</label>
        <div className="form-chips">
          {dictionaries.materials.map((m) => (
            <span
              key={m}
              className={`form-chip ${form.materials.includes(m) ? 'form-chip--active' : ''}`}
              onClick={() => toggleArray('materials', m)}
            >
              {m}
            </span>
          ))}
        </div>
        {errors.materials && <div className="form-error">{errors.materials}</div>}
      </div>

      <div className="form-section">
        <label className="form-label">季节</label>
        <div className="form-chips">
          {dictionaries.seasons.map((s) => (
            <span
              key={s}
              className={`form-chip ${form.seasons.includes(s) ? 'form-chip--active' : ''}`}
              onClick={() => toggleArray('seasons', s)}
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      <div className="form-row">
        <div className="form-section form-section--half">
          <label className="form-label">厚度</label>
          <div className="form-chips form-chips--small">
            {dictionaries.thicknessOptions.map((t) => (
              <span
                key={t}
                className={`form-chip form-chip--small ${form.thickness === t ? 'form-chip--active' : ''}`}
                onClick={() => update('thickness', form.thickness === t ? '' : t)}
              >
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="form-section form-section--half">
          <label className="form-label">洗涤要求</label>
          <select
            className="form-input"
            value={form.washRequirement}
            onChange={(e) => update('washRequirement', e.target.value as WashRequirement)}
          >
            <option value="">不限</option>
            {dictionaries.washRequirements.map((w) => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-section">
        <label className="form-label">存放位置</label>
        <div className="form-chips">
          {dictionaries.storageLocations.map((loc) => (
            <span
              key={loc}
              className={`form-chip ${form.storageLocation === loc ? 'form-chip--active' : ''}`}
              onClick={() => update('storageLocation', form.storageLocation === loc ? '' : loc)}
            >
              {loc}
            </span>
          ))}
        </div>
        <input
          type="text"
          className="form-input form-input--mt"
          value={form.storageLocation}
          onChange={(e) => update('storageLocation', e.target.value)}
          placeholder="自定义存放位置"
        />
      </div>

      <div className="form-section">
        <label className="form-label">状态</label>
        <div className="form-chips">
          {(['active', 'idle', 'discarded', 'donated'] as const).map((s) => (
            <span
              key={s}
              className={`form-chip ${form.status === s ? 'form-chip--active' : ''}`}
              onClick={() => {
                update('status', s)
                if (s !== 'discarded' && s !== 'donated') {
                  update('discardDate', '')
                  update('discardReason', '')
                  update('resalePrice', '')
                }
              }}
            >
              {s === 'active' ? '使用中' : s === 'idle' ? '闲置' : s === 'discarded' ? '已淘汰' : '已捐赠/转卖'}
            </span>
          ))}
        </div>
      </div>

      {(form.status === 'discarded' || form.status === 'donated') && (
        <div className="form-discard-section">
          <div className="form-section">
            <label className="form-label">淘汰/转卖日期</label>
            <input
              type="date"
              className="form-input"
              value={form.discardDate}
              onChange={(e) => update('discardDate', e.target.value)}
              max={todayStr()}
            />
          </div>
          <div className="form-section">
            <label className="form-label">原因</label>
            <div className="form-chips form-chips--small">
              {DISCARD_REASONS.map((r) => (
                <span
                  key={r}
                  className={`form-chip form-chip--small ${form.discardReason === r ? 'form-chip--active' : ''}`}
                  onClick={() => update('discardReason', form.discardReason === r ? '' : r)}
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
          {form.status === 'donated' && (
            <div className="form-section">
              <label className="form-label">转卖价格</label>
              <input
                type="number"
                className="form-input"
                value={form.resalePrice}
                onChange={(e) => update('resalePrice', e.target.value)}
                placeholder="¥"
                min="0"
                step="0.01"
              />
            </div>
          )}
        </div>
      )}

      <div className="form-section">
        <label className="form-label">备注</label>
        <textarea
          className="form-textarea"
          value={form.notes}
          onChange={(e) => update('notes', e.target.value)}
          placeholder="补充说明..."
          rows={3}
        />
      </div>

      <div className="form-actions">
        {errors._form && <div className="form-error form-error--block">{errors._form}</div>}
        <button className="btn-primary" onClick={handleSubmit} disabled={saving}>
          {saving ? '保存中...' : '保存'}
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
              <button className="btn-delete-outline" onClick={() => setDeleteConfirm(true)}>删除此衣物</button>
            )}
          </>
        )}
      </div>

      {cropState && (
        <ImageCrop
          imageSrc={cropState.objectUrl}
          onConfirm={handleCropConfirm}
          onUseOriginal={handleCropUseOriginal}
          onCancel={handleCropCancel}
          uploading={uploading}
        />
      )}

      <div className="form-bottom-space" />
    </div>
  )
}
