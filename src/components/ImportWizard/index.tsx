import { useState, useRef } from 'react'
import type { ExportData, ImportStrategy, ImportPreview } from '../../types'
import { importAll } from '../../services/exportService'
import { extractZip } from '../../utils/zip'
import Icon from '../Icon'
import './index.css'

type ImportWizardProps = {
  onClose: () => void
  onComplete: () => void
}

type WizardStep = 'select' | 'preview' | 'strategy' | 'confirm'

export default function ImportWizard({ onClose, onComplete }: ImportWizardProps) {
  const [step, setStep] = useState<WizardStep>('select')
  const [data, setData] = useState<ExportData | null>(null)
  const [preview, setPreview] = useState<ImportPreview>({ clothes: 0, washBatches: 0, outfits: 0, outfitSets: 0, dictionaries: 0 })
  const [strategy, setStrategy] = useState<ImportStrategy>('merge')
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const parseFile = async (file: File) => {
    setError('')
    try {
      if (file.name.endsWith('.zip')) {
        const zipMap = await extractZip(file)
        const jsonEntry = zipMap.get('data.json')
        if (!jsonEntry) throw new Error('ZIP 中未找到 data.json')
        const parsed = JSON.parse(jsonEntry) as ExportData
        if (!parsed.version) throw new Error('无效的备份文件')
        setData(parsed)
        setPreview({
          clothes: parsed.clothes?.length ?? 0,
          washBatches: parsed.washBatches?.length ?? 0,
          outfits: parsed.outfits?.length ?? 0,
          outfitSets: parsed.outfitSets?.length ?? 0,
          dictionaries: parsed.dictionaries?.length ?? 0,
        })
      } else {
        const text = await file.text()
        const parsed = JSON.parse(text) as ExportData
        if (!parsed.version) throw new Error('无效的备份文件')
        setData(parsed)
        setPreview({
          clothes: parsed.clothes?.length ?? 0,
          washBatches: parsed.washBatches?.length ?? 0,
          outfits: parsed.outfits?.length ?? 0,
          outfitSets: parsed.outfitSets?.length ?? 0,
          dictionaries: parsed.dictionaries?.length ?? 0,
        })
      }
      setStep('preview')
    } catch (e) {
      setError(e instanceof Error ? e.message : '文件解析失败')
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) parseFile(file)
  }

  const handleImport = async () => {
    if (!data) return
    setImporting(true)
    setError('')
    try {
      await importAll(data, strategy)
      setStep('confirm')
    } catch (e) {
      setError(e instanceof Error ? e.message : '导入失败')
    } finally {
      setImporting(false)
    }
  }

  const totalRecords = preview.clothes + preview.washBatches + preview.outfits + preview.outfitSets + preview.dictionaries

  return (
    <div className="import-overlay" onClick={onClose}>
      <div className="import-wizard" onClick={(e) => e.stopPropagation()}>
        <div className="import-wizard__header">
          <div className="import-wizard__title">
            {step === 'select' && '选择备份文件'}
            {step === 'preview' && '预览数据'}
            {step === 'strategy' && '选择导入策略'}
            {step === 'confirm' && '导入完成'}
          </div>
          <button className="import-wizard__close" onClick={onClose}><Icon name="close" size={20} /></button>
        </div>

        <div className="import-wizard__steps">
          <div className={`import-step ${step === 'select' ? 'import-step--active' : 'import-step--done'}`}>1</div>
          <div className="import-step-line" />
          <div className={`import-step ${step === 'preview' ? 'import-step--active' : ['strategy', 'confirm'].includes(step) ? 'import-step--done' : ''}`}>2</div>
          <div className="import-step-line" />
          <div className={`import-step ${step === 'strategy' ? 'import-step--active' : step === 'confirm' ? 'import-step--done' : ''}`}>3</div>
          <div className="import-step-line" />
          <div className={`import-step ${step === 'confirm' ? 'import-step--active' : ''}`}>4</div>
        </div>

        {error && <div className="import-wizard__error">{error}</div>}

        {step === 'select' && (
          <div className="import-wizard__body">
            <div className="import-upload" onClick={() => fileRef.current?.click()}>
              <div className="import-upload__icon"><Icon name="folder" size={48} /></div>
              <div className="import-upload__text">点击选择文件</div>
              <div className="import-upload__hint">支持 .json 和 .zip 格式</div>
            </div>
            <input ref={fileRef} type="file" accept=".json,.zip" onChange={handleFileChange} hidden />
          </div>
        )}

        {step === 'preview' && (
          <div className="import-wizard__body">
            <div className="import-preview">
              <div className="import-preview__total">共 {totalRecords} 条记录</div>
              {preview.dictionaries > 0 && (
                <div className="import-preview__item">字典数据：{preview.dictionaries} 项</div>
              )}
              {preview.clothes > 0 && (
                <div className="import-preview__item">衣物：{preview.clothes} 件</div>
              )}
              {preview.washBatches > 0 && (
                <div className="import-preview__item">清洗记录：{preview.washBatches} 批</div>
              )}
              {preview.outfitSets > 0 && (
                <div className="import-preview__item">搭配套装：{preview.outfitSets} 套</div>
              )}
              {preview.outfits > 0 && (
                <div className="import-preview__item">穿搭记录：{preview.outfits} 条</div>
              )}
            </div>
            <div className="import-wizard__actions">
              <button className="import-btn import-btn--secondary" onClick={() => { setData(null); setStep('select') }}>重新选择</button>
              <button className="import-btn import-btn--primary" onClick={() => setStep('strategy')}>下一步</button>
            </div>
          </div>
        )}

        {step === 'strategy' && (
          <div className="import-wizard__body">
            <div className="import-strategies">
              <label className={`import-strategy ${strategy === 'merge' ? 'import-strategy--active' : ''}`}>
                <input type="radio" name="strategy" value="merge" checked={strategy === 'merge'} onChange={() => setStrategy('merge')} />
                <div className="import-strategy__content">
                  <div className="import-strategy__label">合并（推荐）</div>
                  <div className="import-strategy__desc">按 ID 更新已有记录，插入新记录</div>
                </div>
              </label>
              <label className={`import-strategy ${strategy === 'append' ? 'import-strategy--active' : ''}`}>
                <input type="radio" name="strategy" value="append" checked={strategy === 'append'} onChange={() => setStrategy('append')} />
                <div className="import-strategy__content">
                  <div className="import-strategy__label">追加</div>
                  <div className="import-strategy__desc">仅导入新 ID 的记录，已有记录保持不变</div>
                </div>
              </label>
              <label className={`import-strategy ${strategy === 'overwrite' ? 'import-strategy--active' : ''}`}>
                <input type="radio" name="strategy" value="overwrite" checked={strategy === 'overwrite'} onChange={() => setStrategy('overwrite')} />
                <div className="import-strategy__content">
                  <div className="import-strategy__label">覆盖</div>
                  <div className="import-strategy__desc import-strategy__desc--danger">清空现有数据后导入，不可恢复</div>
                </div>
              </label>
            </div>
            <div className="import-wizard__actions">
              <button className="import-btn import-btn--secondary" onClick={() => setStep('preview')}>上一步</button>
              <button className="import-btn import-btn--primary" onClick={handleImport} disabled={importing}>
                {importing ? '导入中...' : '确认导入'}
              </button>
            </div>
          </div>
        )}

        {step === 'confirm' && (
          <div className="import-wizard__body">
            <div className="import-success">
              <div className="import-success__icon"><Icon name="check" size={48} /></div>
              <div className="import-success__text">导入完成！</div>
              <div className="import-success__desc">共导入 {totalRecords} 条记录</div>
            </div>
            <button className="import-btn import-btn--primary import-btn--full" onClick={onComplete}>完成</button>
          </div>
        )}
      </div>
    </div>
  )
}
