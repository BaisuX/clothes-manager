import type { ExportData, ImportStrategy } from '../types'
import { supabase } from './supabase'
import { createZip, downloadBlob } from '../utils/zip'

export async function exportAll(): Promise<ExportData> {
  const [clothesRes, washRes, outfitsRes, setsRes, dictRes] = await Promise.all([
    supabase.from('clothes').select('*'),
    supabase.from('washBatches').select('*'),
    supabase.from('outfits').select('*'),
    supabase.from('outfitSets').select('*'),
    supabase.from('dictionaries').select('*'),
  ])

  return {
    version: '2.0.0',
    exportedAt: new Date().toISOString(),
    clothes: (clothesRes.data as ExportData['clothes']) ?? [],
    washBatches: (washRes.data as ExportData['washBatches']) ?? [],
    outfits: (outfitsRes.data as ExportData['outfits']) ?? [],
    outfitSets: (setsRes.data as ExportData['outfitSets']) ?? [],
    dictionaries: (dictRes.data as ExportData['dictionaries']) ?? [],
  }
}

export function downloadJson(data: ExportData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `clothes-manager-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export async function exportClothesCsv(): Promise<void> {
  const { data, error } = await supabase.from('clothes').select('*')
  if (error) throw error
  const clothes = data ?? []
  if (clothes.length === 0) throw new Error('没有衣物数据可导出')

  const headers = [
    '名称', '品类', '品牌', '购买日期', '购买价格', '购买渠道', '购买来源',
    '颜色', '尺码', '材质', '季节', '厚度', '存放位置', '洗涤要求',
    '状态', '穿搭次数', '最后穿搭日期', '最后清洗日期',
    '淘汰日期', '淘汰原因', '转卖价格', '创建时间',
  ]

  const escapeCsv = (val: unknown): string => {
    const str = val === null || val === undefined ? '' : String(val)
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  const rows = clothes.map((c: Record<string, unknown>) => [
    escapeCsv(c.name), escapeCsv(c.category), escapeCsv(c.brand),
    escapeCsv(c.purchaseDate), escapeCsv(c.purchasePrice), escapeCsv(c.purchaseChannel),
    escapeCsv(c.purchaseSource), escapeCsv(c.color), escapeCsv(c.size),
    escapeCsv(Array.isArray(c.materials) ? c.materials.join('/') : c.materials),
    escapeCsv(Array.isArray(c.seasons) ? c.seasons.join('/') : c.seasons),
    escapeCsv(c.thickness), escapeCsv(c.storageLocation), escapeCsv(c.washRequirement),
    escapeCsv(c.status), escapeCsv(c.wearCount), escapeCsv(c.lastWornDate),
    escapeCsv(c.lastWashDate), escapeCsv(c.discardDate), escapeCsv(c.discardReason),
    escapeCsv(c.resalePrice), escapeCsv(c.createdAt),
  ])

  const bom = '\uFEFF'
  const csv = bom + [headers.join(','), ...rows.map((r: string[]) => r.join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  downloadBlob(blob, `clothes-list-${new Date().toISOString().slice(0, 10)}.csv`)
}

export async function exportWithImages(): Promise<void> {
  const data = await exportAll()
  const jsonStr = JSON.stringify(data, null, 2)

  const imageFiles: { name: string; content: Blob }[] = []

  for (const cloth of data.clothes) {
    if (!cloth.images || cloth.images.length === 0) continue
    for (let i = 0; i < cloth.images.length; i++) {
      const url = cloth.images[i]
      if (!url.startsWith('http')) continue
      try {
        const res = await fetch(url)
        const blob = await res.blob()
        const ext = blob.type.includes('webp') ? 'webp' : blob.type.includes('png') ? 'png' : 'jpg'
        const filename = `images/${cloth.id}_${i}.${ext}`
        imageFiles.push({ name: filename, content: blob })
      } catch {
        // skip failed images
      }
    }
  }

  const zip = await createZip([{ name: 'data.json', content: jsonStr }, ...imageFiles])
  downloadBlob(zip, `clothes-manager-backup-${new Date().toISOString().slice(0, 10)}.zip`)
}

async function clearTable(tableName: string): Promise<void> {
  const { error } = await supabase.from(tableName).delete().neq('id', '')
  if (error) throw error
}

export async function importAll(data: ExportData, strategy: ImportStrategy = 'merge'): Promise<void> {
  if (strategy === 'overwrite') {
    await clearTable('outfits')
    await clearTable('outfitSets')
    await clearTable('washBatches')
    await clearTable('clothes')
    await clearTable('dictionaries')
  }

  if (data.dictionaries?.length) {
    if (strategy === 'append') {
      const { data: existing } = await supabase.from('dictionaries').select('id')
      const existingIds = new Set((existing ?? []).map((d: Record<string, unknown>) => d.id))
      const newItems = data.dictionaries.filter((d) => !existingIds.has(d.id))
      if (newItems.length > 0) {
        const { error } = await supabase.from('dictionaries').insert(newItems)
        if (error) throw error
      }
    } else {
      const { error } = await supabase.from('dictionaries').upsert(data.dictionaries)
      if (error) throw error
    }
  }

  if (data.clothes?.length) {
    if (strategy === 'append') {
      const { data: existing } = await supabase.from('clothes').select('id')
      const existingIds = new Set((existing ?? []).map((c: Record<string, unknown>) => c.id))
      const newItems = data.clothes.filter((c) => !existingIds.has(c.id))
      if (newItems.length > 0) {
        const { error } = await supabase.from('clothes').insert(newItems)
        if (error) throw error
      }
    } else {
      const { error } = await supabase.from('clothes').upsert(data.clothes)
      if (error) throw error
    }
  }

  if (data.washBatches?.length) {
    if (strategy === 'append') {
      const { data: existing } = await supabase.from('washBatches').select('id')
      const existingIds = new Set((existing ?? []).map((w: Record<string, unknown>) => w.id))
      const newItems = data.washBatches.filter((w) => !existingIds.has(w.id))
      if (newItems.length > 0) {
        const { error } = await supabase.from('washBatches').insert(newItems)
        if (error) throw error
      }
    } else {
      const { error } = await supabase.from('washBatches').upsert(data.washBatches)
      if (error) throw error
    }
  }

  if (data.outfitSets?.length) {
    if (strategy === 'append') {
      const { data: existing } = await supabase.from('outfitSets').select('id')
      const existingIds = new Set((existing ?? []).map((s: Record<string, unknown>) => s.id))
      const newItems = data.outfitSets.filter((s) => !existingIds.has(s.id))
      if (newItems.length > 0) {
        const { error } = await supabase.from('outfitSets').insert(newItems)
        if (error) throw error
      }
    } else {
      const { error } = await supabase.from('outfitSets').upsert(data.outfitSets)
      if (error) throw error
    }
  }

  if (data.outfits?.length) {
    if (strategy === 'append') {
      const { data: existing } = await supabase.from('outfits').select('id')
      const existingIds = new Set((existing ?? []).map((o: Record<string, unknown>) => o.id))
      const newItems = data.outfits.filter((o) => !existingIds.has(o.id))
      if (newItems.length > 0) {
        const { error } = await supabase.from('outfits').insert(newItems)
        if (error) throw error
      }
    } else {
      const { error } = await supabase.from('outfits').upsert(data.outfits)
      if (error) throw error
    }
  }
}
