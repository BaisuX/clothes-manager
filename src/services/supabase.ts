import { createClient } from '@supabase/supabase-js'

const STORAGE_URL_KEY = 'supabase_url'
const STORAGE_KEY_KEY = 'supabase_anon_key'

export function getSupabaseConfig(): { url: string; anonKey: string } {
  const localStorageUrl = localStorage.getItem(STORAGE_URL_KEY)
  const localStorageKey = localStorage.getItem(STORAGE_KEY_KEY)
  
  if (localStorageUrl && localStorageKey) {
    return { url: localStorageUrl, anonKey: localStorageKey }
  }
  
  if (import.meta.env.DEV) {
    const envUrl = import.meta.env.VITE_SUPABASE_URL
    const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY
    if (envUrl && envKey) {
      return { url: envUrl, anonKey: envKey }
    }
  }
  
  return { url: '', anonKey: '' }
}

export function setSupabaseConfig(url: string, anonKey: string): void {
  localStorage.setItem(STORAGE_URL_KEY, url)
  localStorage.setItem(STORAGE_KEY_KEY, anonKey)
}

export function clearSupabaseConfig(): void {
  localStorage.removeItem(STORAGE_URL_KEY)
  localStorage.removeItem(STORAGE_KEY_KEY)
}

export function hasSupabaseConfig(): boolean {
  const { url, anonKey } = getSupabaseConfig()
  return !!url && !!anonKey
}

const config = getSupabaseConfig()
export const supabase = createClient(config.url || 'https://placeholder.supabase.co', config.anonKey || 'placeholder')
