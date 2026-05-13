import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchAllClothes, saveClothes } from '../../services/clothesService'
import { migrateBase64Image, isBase64 } from '../../services/imageService'
import Icon from '../../components/Icon'
import type { Clothes } from '../../types'
import './index.css'

type MigrationStatus = 'pending' | 'running' | 'done' | 'error'

export default function MigratePage() {
  const navigate = useNavigate()
  const [status, setStatus] = useState<MigrationStatus>('pending')
  const [progress, setProgress] = useState('')
  const [log, setLog] = useState<string[]>([])
  const [migratedCount, setMigratedCount] = useState(0)
  const [errorCount, setErrorCount] = useState(0)

  const appendLog = (msg: string) => {
    setLog((prev) => [...prev, msg])
  }

  const startMigration = async () => {
    setStatus('running')
    appendLog('开始扫描衣物数据...')

    let clothes: Clothes[]
    try {
      clothes = await fetchAllClothes()
    } catch (e) {
      appendLog(`❌ 获取衣物数据失败: ${e instanceof Error ? e.message : '未知错误'}`)
      setStatus('error')
      return
    }

    const needMigration = clothes.filter((c) => c.images.some((img) => isBase64(img)))
    appendLog(`扫描完成，共 ${clothes.length} 件衣物，${needMigration.length} 件含 base64 图片需要迁移`)

    if (needMigration.length === 0) {
      appendLog('✅ 没有需要迁移的图片，所有图片已是 Storage URL 格式')
      setStatus('done')
      return
    }

    let migrated = 0
    let errors = 0

    for (const cloth of needMigration) {
      setProgress(`正在处理: ${cloth.name}`)
      appendLog(`--- 处理: ${cloth.name} (${cloth.id}) ---`)

      const newImages: string[] = []
      for (let i = 0; i < cloth.images.length; i++) {
        const img = cloth.images[i]
        if (!isBase64(img)) {
          newImages.push(img)
          continue
        }

        try {
          const url = await migrateBase64Image(img, cloth.id, i)
          newImages.push(url)
          appendLog(`  ✅ 图片 ${i + 1} 迁移成功`)
        } catch (e) {
          appendLog(`  ❌ 图片 ${i + 1} 迁移失败: ${e instanceof Error ? e.message : '未知错误'}`)
          newImages.push(img)
          errors++
        }
      }

      try {
        await saveClothes({ ...cloth, images: newImages, purchasePrice: String(cloth.purchasePrice), resalePrice: String(cloth.resalePrice || '') }, cloth.id)
        migrated++
        setMigratedCount(migrated)
        appendLog(`  ✅ 衣物保存成功`)
      } catch (e) {
        appendLog(`  ❌ 衣物保存失败: ${e instanceof Error ? e.message : '未知错误'}`)
        errors++
      }
      setErrorCount(errors)
    }

    setProgress('')
    appendLog(`\n迁移完成！成功: ${migrated} 件，失败图片: ${errors} 张`)
    setStatus('done')
  }

  return (
    <div className="migrate-page">
      <div className="page-header">
        <button className="btn-back btn-back--icon" onClick={() => navigate(-1)}><Icon name="arrowLeft" size={16} /> 返回</button>
        <h1 className="page-title">图片迁移</h1>
        <div />
      </div>

      <div className="migrate-content">
        <div className="migrate-card">
          <h2 className="migrate-card__title">Base64 → Supabase Storage</h2>
          <p className="migrate-card__desc">
            将衣物图片从数据库中的 base64 数据迁移至 Supabase Storage 对象存储。
            迁移过程中会自动压缩图片为 WebP 格式，压缩后图片存入 Storage，数据库中的旧 base64 数据会被替换为 Storage URL。
          </p>

          {status === 'pending' && (
            <button className="btn-primary" onClick={startMigration}>开始迁移</button>
          )}

          {status === 'running' && (
            <div className="migrate-progress">
              <div className="migrate-spinner" />
              <span>{progress || '处理中...'}</span>
            </div>
          )}

          {status === 'done' && (
            <div className="migrate-summary">
              <div className="migrate-summary__item">
                <span className="migrate-summary__label">成功迁移</span>
                <span className="migrate-summary__value migrate-summary__value--success">{migratedCount} 件</span>
              </div>
              {errorCount > 0 && (
                <div className="migrate-summary__item">
                  <span className="migrate-summary__label">失败图片</span>
                  <span className="migrate-summary__value migrate-summary__value--error">{errorCount} 张</span>
                </div>
              )}
              <button className="btn-primary" onClick={() => navigate('/')}>返回首页</button>
            </div>
          )}
        </div>

        {log.length > 0 && (
          <div className="migrate-log">
            <div className="migrate-log__header">迁移日志</div>
            <div className="migrate-log__body">
              {log.map((line, i) => (
                <div key={i} className="migrate-log__line">{line}</div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="form-bottom-space" />
    </div>
  )
}
