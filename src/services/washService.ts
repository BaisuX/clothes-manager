import type { WashBatch, WashBatchFormData } from '../types'
import { getAll, getById, put, remove } from './db'
import { generateId } from '../utils/id'

const STORE = 'washBatches'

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
