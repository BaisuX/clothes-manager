import { supabase } from './supabase'

export async function getAll<T>(storeName: string): Promise<T[]> {
  const { data, error } = await supabase.from(storeName).select('*')
  if (error) throw error
  return (data as T[]) ?? []
}

export async function getById<T>(storeName: string, id: string): Promise<T | undefined> {
  const { data, error } = await supabase.from(storeName).select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data as T | undefined
}

export async function put<T extends { id: string }>(storeName: string, item: T): Promise<void> {
  const { error } = await supabase.from(storeName).upsert(item)
  if (error) throw error
}

export async function remove(storeName: string, id: string): Promise<void> {
  const { error } = await supabase.from(storeName).delete().eq('id', id)
  if (error) throw error
}
