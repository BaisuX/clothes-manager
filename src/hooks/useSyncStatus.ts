import { useState, useCallback } from 'react'

const SYNC_KEY = 'last-sync-time'

export function useSyncStatus() {
  const [lastSync, setLastSync] = useState<string>(() => {
    return localStorage.getItem(SYNC_KEY) || ''
  })

  const updateSyncTime = useCallback(() => {
    const now = new Date().toISOString()
    localStorage.setItem(SYNC_KEY, now)
    setLastSync(now)
  }, [])

  const formatLastSync = useCallback(() => {
    if (!lastSync) return '未同步'
    const now = new Date()
    const sync = new Date(lastSync)
    const diffMs = now.getTime() - sync.getTime()
    const diffMin = Math.floor(diffMs / (1000 * 60))

    if (diffMin < 1) return '刚刚同步'
    if (diffMin < 60) return `${diffMin} 分钟前同步`
    const diffHours = Math.floor(diffMin / 60)
    if (diffHours < 24) return `${diffHours} 小时前同步`
    const diffDays = Math.floor(diffHours / 24)
    if (diffDays < 7) return `${diffDays} 天前同步`
    const y = sync.getFullYear()
    const m = String(sync.getMonth() + 1).padStart(2, '0')
    const d = String(sync.getDate()).padStart(2, '0')
    const h = String(sync.getHours()).padStart(2, '0')
    const min = String(sync.getMinutes()).padStart(2, '0')
    return `${y}-${m}-${d} ${h}:${min}`
  }, [lastSync])

  return { lastSync, updateSyncTime, formatLastSync }
}
