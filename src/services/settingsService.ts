import type { UserSettings } from '../types'
import { supabase } from './supabase'

const TABLE_NAME = 'settings'

export async function fetchSettings(): Promise<UserSettings> {
  const { data, error } = await supabase.from(TABLE_NAME).select('*').eq('id', 'user').maybeSingle()
  if (error) throw error
  if (!data) return { city: '', idleDaysThreshold: 90, washReminderDays: 7, theme: 'light' }
  return data.value as UserSettings
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  const now = new Date().toISOString()
  const { error } = await supabase.from(TABLE_NAME).upsert({
    id: 'user',
    value: settings,
    createdAt: now,
    updatedAt: now,
  })
  if (error) throw error
}
