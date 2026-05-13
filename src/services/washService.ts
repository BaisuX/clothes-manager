import type { WashBatch, WashBatchFormData } from '../types'
import { getAll, getById, put, remove } from './db'
import { generateId } from '../utils/id'
import { supabase } from './supabase'

const STORE = 'washBatches'

async function syncClothesLastWashDates(clothesIds: string[]): Promise<void> {
  const affectedClothesIds = Array.from(new Set(clothesIds))
  if (affectedClothesIds.length === 0) return

  const allBatches = await fetchAllWashBatches()
  const latestWashDateByClothesId = new Map<string, string>()

  for (const clothesId of affectedClothesIds) {
    const latestWashDate = allBatches
      .filter((batch) => batch.clothesIds.includes(clothesId))
      .map((batch) => batch.washDate)
      .sort((a, b) => b.localeCompare(a))[0] || ''

    latestWashDateByClothesId.set(clothesId, latestWashDate)
  }

  await Promise.all(
    affectedClothesIds.map(async (clothesId) => {
      const { error } = await supabase
        .from('clothes')
        .update({
          lastWashDate: latestWashDateByClothesId.get(clothesId) || '',
          updatedAt: new Date().toISOString(),
        })
        .eq('id', clothesId)

      if (error) throw error
    })
  )
}

export async function fetchAllWashBatches(): Promise<WashBatch[]> {
  return getAll<WashBatch>(STORE)
}

export async function fetchWashBatchById(id: string): Promise<WashBatch | undefined> {
  return getById<WashBatch>(STORE, id)
}

export async function saveWashBatch(formData: WashBatchFormData): Promise<WashBatch> {
  const now = new Date().toISOString()
  const id = generateId()

  const batch: WashBatch = {
    ...formData,
    id,
    duration: formData.duration ? Number(formData.duration) : 0,
    createdAt: now,
    updatedAt: now,
  }

  await put(STORE, batch)
  await syncClothesLastWashDates(formData.clothesIds)
  return batch
}

export async function updateWashBatch(formData: WashBatchFormData, batchId: string): Promise<WashBatch> {
  const now = new Date().toISOString()
  const existing = await fetchWashBatchById(batchId)

  const batch: WashBatch = {
    ...formData,
    id: batchId,
    duration: formData.duration ? Number(formData.duration) : 0,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  }

  await put(STORE, batch)
  await syncClothesLastWashDates([...(existing?.clothesIds || []), ...formData.clothesIds])
  return batch
}

export async function deleteWashBatch(id: string): Promise<void> {
  return remove(STORE, id)
}

export async function fetchRecentWashBatches(limit = 3): Promise<WashBatch[]> {
  const all = await getAll<WashBatch>(STORE)
  return all
    .sort((a, b) => new Date(b.washDate).getTime() - new Date(a.washDate).getTime())
    .slice(0, limit)
}
