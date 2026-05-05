import type { ExportData } from '../types'
import { supabase } from './supabase'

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

export async function importAll(data: ExportData): Promise<void> {
  if (data.dictionaries?.length) {
    const { error } = await supabase.from('dictionaries').upsert(data.dictionaries)
    if (error) throw error
  }
  if (data.clothes?.length) {
    const { error } = await supabase.from('clothes').upsert(data.clothes)
    if (error) throw error
  }
  if (data.washBatches?.length) {
    const { error } = await supabase.from('washBatches').upsert(data.washBatches)
    if (error) throw error
  }
  if (data.outfitSets?.length) {
    const { error } = await supabase.from('outfitSets').upsert(data.outfitSets)
    if (error) throw error
  }
  if (data.outfits?.length) {
    const { error } = await supabase.from('outfits').upsert(data.outfits)
    if (error) throw error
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
