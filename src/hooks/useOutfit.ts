import { useState, useEffect, useCallback } from 'react'
import type { Outfit, OutfitFormData } from '../types'
import * as outfitService from '../services/outfitService'

export function useOutfitList() {
  const [outfits, setOutfits] = useState<Outfit[]>([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    setLoading(true)
    outfitService.fetchAllOutfits().then((data) => {
      setOutfits(data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()))
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  return { outfits, loading, reload }
}

export function useOutfitDetail(id: string | undefined) {
  const [outfit, setOutfit] = useState<Outfit | null>(null)
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    if (!id) return
    setLoading(true)
    outfitService.fetchOutfitById(id).then((data) => {
      setOutfit(data || null)
      setLoading(false)
    })
  }, [id])

  useEffect(() => {
    reload()
  }, [reload])

  return { outfit, loading, reload }
}

export function useSaveOutfit() {
  const [saving, setSaving] = useState(false)

  const save = useCallback(async (data: OutfitFormData, outfitId: string) => {
    setSaving(true)
    try {
      return await outfitService.saveOutfit(data, outfitId)
    } finally {
      setSaving(false)
    }
  }, [])

  return { save, saving }
}

export function useDeleteOutfit() {
  const [deleting, setDeleting] = useState(false)

  const remove = useCallback(async (id: string) => {
    setDeleting(true)
    try {
      await outfitService.deleteOutfit(id)
    } finally {
      setDeleting(false)
    }
  }, [])

  return { remove, deleting }
}
