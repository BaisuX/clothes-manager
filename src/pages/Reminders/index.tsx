import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDictionary } from '../../contexts/DictionaryContext'
import { saveDictionary } from '../../services/dictionaryService'
import Icon from '../../components/Icon'
import type { ReminderSettings } from '../../types'
import { DEFAULT_REMINDER_SETTINGS } from '../../types'
import './index.css'

export default function RemindersPage() {
  const navigate = useNavigate()
  const { dictionaries, refresh } = useDictionary()
  const current = dictionaries.reminderSettings

  const [idleDays, setIdleDays] = useState(String(current.idleDaysThreshold))
  const [washDays, setWashDays] = useState(String(current.washReminderDays))
  const [wearCount, setWearCount] = useState(String(current.wearCountReminder))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    const idle = Number(idleDays)
    const wash = Number(washDays)
    const wear = Number(wearCount)

    if (isNaN(idle) || isNaN(wash) || isNaN(wear) || idle < 0 || wash < 0 || wear < 0) {
      setError('请输入有效的非负数字')
      return
    }

    const settings: ReminderSettings = {
      idleDaysThreshold: idle,
      washReminderDays: wash,
      wearCountReminder: wear,
    }

    setSaving(true)
    setError('')
    try {
      await saveDictionary('userSettings', [JSON.stringify(settings)])
      await refresh()
      navigate(-1)
    } catch {
      setError('保存失败，请重试')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    setIdleDays(String(DEFAULT_REMINDER_SETTINGS.idleDaysThreshold))
    setWashDays(String(DEFAULT_REMINDER_SETTINGS.washReminderDays))
    setWearCount(String(DEFAULT_REMINDER_SETTINGS.wearCountReminder))
  }

  return (
    <div className="reminders-page">
      <div className="page-header">
        <button className="btn-back btn-back--icon" onClick={() => navigate(-1)}><Icon name="arrowLeft" size={16} /> 返回</button>
        <h1 className="page-title">提醒设置</h1>
        <div />
      </div>

      <div className="reminders-section">
        <label className="reminders-label">闲置提醒（天）</label>
        <input
          type="number"
          className="reminders-input"
          value={idleDays}
          onChange={(e) => setIdleDays(e.target.value)}
          min="0"
          placeholder={String(DEFAULT_REMINDER_SETTINGS.idleDaysThreshold)}
        />
        <div className="reminders-hint">最近 N 天未穿搭的衣物将收到提醒，设为 0 则关闭此提醒</div>
      </div>

      <div className="reminders-section">
        <label className="reminders-label">久未清洗提醒（天）</label>
        <input
          type="number"
          className="reminders-input"
          value={washDays}
          onChange={(e) => setWashDays(e.target.value)}
          min="0"
          placeholder={String(DEFAULT_REMINDER_SETTINGS.washReminderDays)}
        />
        <div className="reminders-hint">最近 N 天未清洗的衣物将收到提醒，设为 0 则关闭此提醒</div>
      </div>

      <div className="reminders-section">
        <label className="reminders-label">穿搭次数清洗提醒（次）</label>
        <input
          type="number"
          className="reminders-input"
          value={wearCount}
          onChange={(e) => setWearCount(e.target.value)}
          min="0"
          placeholder={String(DEFAULT_REMINDER_SETTINGS.wearCountReminder)}
        />
        <div className="reminders-hint">穿搭 N 次后未清洗将收到提醒，设为 0 则关闭此提醒</div>
      </div>

      <div className="reminders-actions">
        {error && <div className="form-error form-error--block">{error}</div>}
        <button className="btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? '保存中...' : '保存'}
        </button>
        <button className="btn-reset" onClick={handleReset}>
          恢复默认
        </button>
      </div>

      <div className="form-bottom-space" />
    </div>
  )
}
