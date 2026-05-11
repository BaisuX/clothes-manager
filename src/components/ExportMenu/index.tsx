import { useState } from 'react'
import { exportAll, downloadJson, exportClothesCsv, exportWithImages } from '../../services/exportService'
import Icon from '../Icon'
import './index.css'

type ExportMenuProps = {
  onClose: () => void
}

export default function ExportMenu({ onClose }: ExportMenuProps) {
  const [exporting, setExporting] = useState(false)
  const [message, setMessage] = useState('')

  const handleExportJson = async () => {
    setExporting(true)
    try {
      const data = await exportAll()
      downloadJson(data)
      setMessage('导出成功')
    } catch {
      setMessage('导出失败')
    } finally {
      setExporting(false)
      setTimeout(() => setMessage(''), 3000)
    }
  }

  const handleExportCsv = async () => {
    setExporting(true)
    try {
      await exportClothesCsv()
      setMessage('导出成功')
    } catch {
      setMessage('导出失败')
    } finally {
      setExporting(false)
      setTimeout(() => setMessage(''), 3000)
    }
  }

  const handleExportZip = async () => {
    setExporting(true)
    try {
      await exportWithImages()
      setMessage('导出成功')
    } catch {
      setMessage('导出失败')
    } finally {
      setExporting(false)
      setTimeout(() => setMessage(''), 3000)
    }
  }

  return (
    <div className="export-overlay" onClick={onClose}>
      <div className="export-menu" onClick={(e) => e.stopPropagation()}>
        <div className="export-menu__header">
          <div className="export-menu__title">导出数据</div>
          <button className="export-menu__close" onClick={onClose}><Icon name="close" size={20} /></button>
        </div>
        {message && <div className="export-menu__message">{message}</div>}
        <div className="export-menu__options">
          <div className="export-option" onClick={handleExportJson}>
            <div className="export-option__icon"><Icon name="file" size={32} /></div>
            <div className="export-option__info">
              <div className="export-option__label">JSON 格式</div>
              <div className="export-option__desc">纯数据，体积最小，可再次导入</div>
            </div>
          </div>
          <div className="export-option" onClick={handleExportZip}>
            <div className="export-option__icon"><Icon name="package" size={32} /></div>
            <div className="export-option__info">
              <div className="export-option__label">JSON + 图片</div>
              <div className="export-option__desc">含衣物图片的 ZIP 备份，体积较大</div>
            </div>
          </div>
          <div className="export-option" onClick={handleExportCsv}>
            <div className="export-option__icon"><Icon name="chart" size={32} /></div>
            <div className="export-option__info">
              <div className="export-option__label">CSV 格式</div>
              <div className="export-option__desc">衣物列表电子表格，可用 Excel 打开</div>
            </div>
          </div>
        </div>
        {exporting && <div className="export-menu__loading">导出中...</div>}
      </div>
    </div>
  )
}
