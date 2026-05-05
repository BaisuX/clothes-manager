import { useState, useEffect, useCallback } from 'react'
import type { WashBatch, WashBatchFormData } from '../types'
import * as washService from '../services/washService'

export function useWashBatches() {
  const [batches, setBatches] = useState<WashBatch[]>([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    setLoading(true)
    washService.fetchAllWashBatches().then((data) => {
      setBatches(data.sort((a, b) => new Date(b.washDate).getTime() - new Date(a.washDate).getTime()))
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    setLoading(true)
    washService.fetchAllWashBatches().then((data) => {
      setBatches(data.sort((a, b) => new Date(b.washDate).getTime() - new Date(a.washDate).getTime()))
      setLoading(false)
    })
  }, [])

  return { batches, loading, reload }
}

export function useSaveWashBatch() {
  const [saving, setSaving] = useState(false)

  const save = useCallback(async (data: WashBatchFormData) => {
    setSaving(true)
    try {
      return await washService.saveWashBatch(data)
    } finally {
      setSaving(false)
    }
  }, [])

  return { save, saving }
}
