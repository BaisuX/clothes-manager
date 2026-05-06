import type { Clothes, ClothesFormData } from '../types'
import { getAll, getById, put, remove } from './db'
import { supabase } from './supabase'
import { deleteImages } from './imageService'

const STORE = 'clothes'

export async function fetchAllClothes(): Promise<Clothes[]> {
  return getAll<Clothes>(STORE)
}

export async function fetchClothesById(id: string): Promise<Clothes | undefined> {
  return getById<Clothes>(STORE, id)
}

export async function saveClothes(formData: ClothesFormData, clothesId: string): Promise<Clothes> {
  const now = new Date().toISOString()
  const existing = await fetchClothesById(clothesId)

  const clothes: Clothes = {
    ...formData,
    id: clothesId,
    purchasePrice: formData.purchasePrice ? Number(formData.purchasePrice) : 0,
    resalePrice: formData.resalePrice ? Number(formData.resalePrice) : 0,
    wearCount: existing?.wearCount || 0,
    lastWornDate: existing?.lastWornDate || '',
    lastWashDate: existing?.lastWashDate || '',
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  }

  await put(STORE, clothes)
  return clothes
}

export async function deleteClothes(id: string): Promise<void> {
  const clothes = await fetchClothesById(id)
  if (clothes && clothes.images.length > 0) {
    await deleteImages(clothes.images)
  }
  return remove(STORE, id)
}

export async function fetchClothesByIds(ids: string[]): Promise<Clothes[]> {
  if (ids.length === 0) return []
  const { data, error } = await supabase.from(STORE).select('*').in('id', ids)
  if (error) throw error
  return (data as Clothes[]) ?? []
}

export async function incrementWearCount(clothesId: string, wornDate: string): Promise<void> {
  const clothes = await fetchClothesById(clothesId)
  if (!clothes) return
  const { error } = await supabase
    .from(STORE)
    .update({
      wearCount: (clothes.wearCount || 0) + 1,
      lastWornDate: wornDate,
      updatedAt: new Date().toISOString(),
    })
    .eq('id', clothesId)
  if (error) console.error('Failed to increment wear count:', error)
}

export async function updateLastWashDate(clothesId: string, washDate: string): Promise<void> {
  const { error } = await supabase
    .from(STORE)
    .update({
      lastWashDate: washDate,
      updatedAt: new Date().toISOString(),
    })
    .eq('id', clothesId)
  if (error) console.error('Failed to update last wash date:', error)
}
