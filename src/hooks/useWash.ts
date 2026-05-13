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

export function useWashDetail(id: string | undefined) {
  const [batch, setBatch] = useState<WashBatch | null>(null)
  const [loading, setLoading] = useState(Boolean(id))

  const reload = useCallback(() => {
    if (!id) {
      setBatch(null)
      setLoading(false)
      return
    }

    setLoading(true)
    washService.fetchWashBatchById(id).then((data) => {
      setBatch(data || null)
      setLoading(false)
    })
  }, [id])

  useEffect(() => {
    reload()
  }, [reload])

  return { batch, loading, reload }
}

export function useSaveWashBatch() {
  const [saving, setSaving] = useState(false)

  const save = useCallback(async (data: WashBatchFormData, batchId?: string) => {
    setSaving(true)
    try {
      return batchId
        ? await washService.updateWashBatch(data, batchId)
        : await washService.saveWashBatch(data)
    } finally {
      setSaving(false)
    }
  }, [])

  return { save, saving }
}
