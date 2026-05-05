import { useState, useEffect, useCallback } from 'react'
import type { Clothes, ClothesFormData } from '../types'
import * as clothesService from '../services/clothesService'

export function useClothesList() {
  const [clothes, setClothes] = useState<Clothes[]>([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    setLoading(true)
    clothesService.fetchAllClothes().then((data) => {
      setClothes(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    setLoading(true)
    clothesService.fetchAllClothes().then((data) => {
      setClothes(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
      setLoading(false)
    })
  }, [])

  return { clothes, loading, reload }
}

export function useClothesDetail(id: string | undefined) {
  const [clothes, setClothes] = useState<Clothes | null>(null)
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    if (!id) return
    setLoading(true)
    clothesService.fetchClothesById(id).then((data) => {
      setClothes(data || null)
      setLoading(false)
    })
  }, [id])

  useEffect(() => {
    if (!id) return
    setLoading(true)
    clothesService.fetchClothesById(id).then((data) => {
      setClothes(data || null)
      setLoading(false)
    })
  }, [id])

  return { clothes, loading, reload }
}

export function useSaveClothes() {
  const [saving, setSaving] = useState(false)

  const save = useCallback(async (data: ClothesFormData, clothesId: string) => {
    setSaving(true)
    try {
      return await clothesService.saveClothes(data, clothesId)
    } finally {
      setSaving(false)
    }
  }, [])

  return { save, saving }
}

export function useDeleteClothes() {
  const [deleting, setDeleting] = useState(false)

  const remove = useCallback(async (id: string) => {
    setDeleting(true)
    try {
      await clothesService.deleteClothes(id)
    } finally {
      setDeleting(false)
    }
  }, [])

  return { remove, deleting }
}
