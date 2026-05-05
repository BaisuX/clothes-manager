import { useState, useEffect, useCallback } from 'react'
import type { OutfitSet, OutfitSetFormData } from '../types'
import * as outfitService from '../services/outfitService'

export function useOutfitSetList() {
  const [sets, setSets] = useState<OutfitSet[]>([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    setLoading(true)
    outfitService.fetchAllOutfitSets().then((data) => {
      setSets(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  return { sets, loading, reload }
}

export function useOutfitSetDetail(id: string | undefined) {
  const [set, setSet] = useState<OutfitSet | null>(null)
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    if (!id) return
    setLoading(true)
    outfitService.fetchOutfitSetById(id).then((data) => {
      setSet(data || null)
      setLoading(false)
    })
  }, [id])

  useEffect(() => {
    reload()
  }, [reload])

  return { set, loading, reload }
}

export function useSaveOutfitSet() {
  const [saving, setSaving] = useState(false)

  const save = useCallback(async (data: OutfitSetFormData, setId: string) => {
    setSaving(true)
    try {
      return await outfitService.saveOutfitSet(data, setId)
    } finally {
      setSaving(false)
    }
  }, [])

  return { save, saving }
}

export function useDeleteOutfitSet() {
  const [deleting, setDeleting] = useState(false)

  const remove = useCallback(async (id: string) => {
    setDeleting(true)
    try {
      await outfitService.deleteOutfitSet(id)
    } finally {
      setDeleting(false)
    }
  }, [])

  return { remove, deleting }
}
