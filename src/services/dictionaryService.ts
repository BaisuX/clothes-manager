import type { DictionaryItem, DictionaryType } from '../types'
import { supabase } from './supabase'

const TABLE_NAME = 'dictionaries'

export async function fetchAllDictionaries(): Promise<DictionaryItem[]> {
  const { data, error } = await supabase.from(TABLE_NAME).select('*')
  if (error) throw error
  return (data as DictionaryItem[]) ?? []
}

export async function fetchDictionary(id: DictionaryType): Promise<DictionaryItem | undefined> {
  const { data, error } = await supabase.from(TABLE_NAME).select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data as DictionaryItem | undefined
}

export async function saveDictionary(id: DictionaryType, items: string[]): Promise<void> {
  const existing = await fetchDictionary(id)
  const now = new Date().toISOString()
  const item: DictionaryItem = {
    id,
    items,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  }
  const { error } = await supabase.from(TABLE_NAME).upsert(item)
  if (error) throw error
}
