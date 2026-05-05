import type { Outfit, OutfitFormData, OutfitSet, OutfitSetFormData } from '../types'
import { getAll, getById, put, remove } from './db'
import { supabase } from './supabase'
import { deleteImage, isStorageUrl } from './imageService'

const OUTFIT_STORE = 'outfits'
const SET_STORE = 'outfitSets'

// ==================== Outfits ====================

export async function fetchAllOutfits(): Promise<Outfit[]> {
  return getAll<Outfit>(OUTFIT_STORE)
}

export async function fetchOutfitById(id: string): Promise<Outfit | undefined> {
  return getById<Outfit>(OUTFIT_STORE, id)
}

export async function fetchOutfitsByDate(date: string): Promise<Outfit[]> {
  const { data, error } = await supabase.from(OUTFIT_STORE).select('*').eq('date', date)
  if (error) throw error
  return (data as Outfit[]) ?? []
}

export async function saveOutfit(formData: OutfitFormData, clothesId: string): Promise<Outfit> {
  const now = new Date().toISOString()
  const existing = await fetchOutfitById(clothesId)

  const outfit: Outfit = {
    ...formData,
    id: clothesId,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  }

  await put(OUTFIT_STORE, outfit)
  return outfit
}

export async function deleteOutfit(id: string): Promise<void> {
  const outfit = await fetchOutfitById(id)
  if (outfit?.image && isStorageUrl(outfit.image)) {
    await deleteImage(outfit.image)
  }
  return remove(OUTFIT_STORE, id)
}

// ==================== OutfitSets ====================

export async function fetchAllOutfitSets(): Promise<OutfitSet[]> {
  return getAll<OutfitSet>(SET_STORE)
}

export async function fetchOutfitSetById(id: string): Promise<OutfitSet | undefined> {
  return getById<OutfitSet>(SET_STORE, id)
}

export async function saveOutfitSet(formData: OutfitSetFormData, setId: string): Promise<OutfitSet> {
  const now = new Date().toISOString()
  const existing = await fetchOutfitSetById(setId)

  const set: OutfitSet = {
    ...formData,
    id: setId,
    minTemp: formData.minTemp ? Number(formData.minTemp) : null,
    maxTemp: formData.maxTemp ? Number(formData.maxTemp) : null,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  }

  await put(SET_STORE, set)
  return set
}

export async function deleteOutfitSet(id: string): Promise<void> {
  return remove(SET_STORE, id)
}
