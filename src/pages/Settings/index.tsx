import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDictionary } from '../../contexts/DictionaryContext'
import { saveDictionary } from '../../services/dictionaryService'
import type { DictionaryType } from '../../types'
import Icon from '../../components/Icon'
import './index.css'

type StringDictionaryKey = Exclude<DictionaryType, 'userSettings'>

const DICT_GROUPS: { key: StringDictionaryKey; label: string }[] = [
  { key: 'categories', label: '品类' },
  { key: 'materials', label: '材质' },
  { key: 'colors', label: '颜色' },
  { key: 'seasons', label: '季节' },
  { key: 'thicknessOptions', label: '厚度' },
  { key: 'washRequirements', label: '洗涤要求' },
  { key: 'washMethods', label: '清洗方式' },
  { key: 'storageLocations', label: '存放位置' },
  { key: 'purchaseSources', label: '购买来源' },
]

export default function SettingsPage() {
  const { dictionaries, refresh } = useDictionary()
  const navigate = useNavigate()
  const [editing, setEditing] = useState<StringDictionaryKey | null>(null)
  const [draft, setDraft] = useState<string[]>([])
  const [newItem, setNewItem] = useState('')
  const [saving, setSaving] = useState(false)

  const startEdit = (key: StringDictionaryKey) => {
    setEditing(key)
    setDraft([...dictionaries[key]])
    setNewItem('')
  }

  const cancelEdit = () => {
    setEditing(null)
    setDraft([])
    setNewItem('')
  }

  const addItem = () => {
    const val = newItem.trim()
    if (!val || draft.includes(val)) return
    setDraft([...draft, val])
    setNewItem('')
  }

  const removeItem = (index: number) => {
    setDraft(draft.filter((_, i) => i !== index))
  }

  const moveItem = (index: number, direction: -1 | 1) => {
    const newIndex = index + direction
    if (newIndex < 0 || newIndex >= draft.length) return
    const next = [...draft]
    ;[next[index], next[newIndex]] = [next[newIndex], next[index]]
    setDraft(next)
  }

  const handleSave = async () => {
    if (!editing) return
    setSaving(true)
    try {
      await saveDictionary(editing, draft)
      await refresh()
      setEditing(null)
      setDraft([])
    } catch (e) {
      console.error('保存失败:', e)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="settings-page">
      <div className="page-header">
        <button className="btn-back btn-back--icon" onClick={() => navigate(-1)}><Icon name="arrowLeft" size={16} /> 返回</button>
        <h1 className="page-title">字典管理</h1>
        <div />
      </div>

      <div className="settings-content">
        <div className="settings-hint">点击任一字典进行编辑，修改后将实时同步到所有页面</div>

        {DICT_GROUPS.map(({ key, label }) => {
          const items = dictionaries[key]
          const isEditing = editing === key

          return (
            <div key={key} className="settings-group">
              <div
                className="settings-group__header"
                onClick={() => (isEditing ? cancelEdit() : startEdit(key))}
              >
                <span className="settings-group__title">{label}</span>
                <span className="settings-group__count">{items.length} 项</span>
                <span className="settings-group__arrow"><Icon name={isEditing ? 'chevronDown' : 'chevronRight'} size={14} /></span>
              </div>

              {!isEditing && (
                <div className="settings-group__preview">
                  {items.map((item) => (
                    <span key={item} className="settings-tag">{item}</span>
                  ))}
                </div>
              )}

              {isEditing && (
                <div className="settings-editor">
                  <div className="settings-editor__list">
                    {draft.map((item, i) => (
                      <div key={`${item}-${i}`} className="settings-editor__item">
                        <div className="settings-editor__actions">
                          <button
                            className="settings-editor__btn"
                            onClick={() => moveItem(i, -1)}
                            disabled={i === 0}
                          ><Icon name="arrowUp" size={12} /></button>
                          <button
                            className="settings-editor__btn"
                            onClick={() => moveItem(i, 1)}
                            disabled={i === draft.length - 1}
                          ><Icon name="arrowDown" size={12} /></button>
                        </div>
                        <span className="settings-editor__text">{item}</span>
                        <button
                          className="settings-editor__remove"
                          onClick={() => removeItem(i)}
                        ><Icon name="close" size={14} /></button>
                      </div>
                    ))}
                    {draft.length === 0 && (
                      <div className="settings-editor__empty">暂无项目</div>
                    )}
                  </div>

                  <div className="settings-editor__add">
                    <input
                      type="text"
                      className="form-input"
                      value={newItem}
                      onChange={(e) => setNewItem(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addItem()}
                      placeholder="输入新项目名称"
                    />
                    <button className="btn-add-item" onClick={addItem} disabled={!newItem.trim()}>添加</button>
                  </div>

                  <div className="settings-editor__footer">
                    <button className="btn-cancel" onClick={cancelEdit}>取消</button>
                    <button className="btn-primary" onClick={handleSave} disabled={saving}>
                      {saving ? '保存中...' : '保存'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="form-bottom-space" />
    </div>
  )
}
