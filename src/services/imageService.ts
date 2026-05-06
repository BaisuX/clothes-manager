import { supabase } from './supabase'
import { generateId } from '../utils/id'

const BUCKET_NAME = 'clothes-images'
const MAX_WIDTH = 1200
const QUALITY = 0.8

export async function compressImage(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      let width = img.width
      let height = img.height

      if (width > MAX_WIDTH) {
        height = (height * MAX_WIDTH) / width
        width = MAX_WIDTH
      }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height

      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Canvas context not available'))
        return
      }

      ctx.drawImage(img, 0, 0, width, height)

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob)
          } else {
            reject(new Error('Image compression failed'))
          }
        },
        'image/webp',
        QUALITY
      )
    }
    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = URL.createObjectURL(file)
  })
}

export async function cropImage(
  imageSrc: string,
  selection: { x: number; y: number; width: number; height: number },
  displaySize: { width: number; height: number },
  naturalSize: { width: number; height: number }
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const scaleX = naturalSize.width / displaySize.width
      const scaleY = naturalSize.height / displaySize.height

      const sx = selection.x * scaleX
      const sy = selection.y * scaleY
      const sw = selection.width * scaleX
      const sh = selection.height * scaleY

      let outWidth = sw
      let outHeight = sh
      if (outWidth > MAX_WIDTH) {
        outHeight = (outHeight * MAX_WIDTH) / outWidth
        outWidth = MAX_WIDTH
      }

      const canvas = document.createElement('canvas')
      canvas.width = outWidth
      canvas.height = outHeight

      const ctx = canvas.getContext('2d')
      if (!ctx) { reject(new Error('Canvas not available')); return }

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outWidth, outHeight)

      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob)
          else reject(new Error('Crop failed'))
        },
        'image/webp',
        QUALITY
      )
    }
    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = imageSrc
  })
}

export async function uploadImage(file: File, clothesId: string): Promise<string> {
  const compressed = await compressImage(file)
  const filename = `${Date.now()}-${generateId().slice(0, 8)}.webp`
  const path = `${clothesId}/${filename}`

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(path, compressed, {
      contentType: 'image/webp',
      upsert: false,
    })

  if (error) {
    throw new Error(`Upload failed: ${error.message}`)
  }

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path)
  return data.publicUrl
}

export async function uploadBlob(blob: Blob, clothesId: string): Promise<string> {
  const filename = `${Date.now()}-${generateId().slice(0, 8)}.webp`
  const path = `${clothesId}/${filename}`

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(path, blob, {
      contentType: 'image/webp',
      upsert: false,
    })

  if (error) throw new Error(`Upload failed: ${error.message}`)

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path)
  return data.publicUrl
}

export function extractStoragePath(url: string): string | null {
  if (!url || !url.includes(BUCKET_NAME)) {
    return null
  }

  const parts = url.split(`${BUCKET_NAME}/`)
  if (parts.length < 2) {
    return null
  }

  return parts[1]
}

export async function deleteImage(url: string): Promise<void> {
  const path = extractStoragePath(url)
  if (!path) {
    return
  }

  const { error } = await supabase.storage.from(BUCKET_NAME).remove([path])
  if (error) {
    console.error('Failed to delete image from Storage:', error)
  }
}

export async function deleteImages(urls: string[]): Promise<void> {
  const paths = urls
    .map((url) => extractStoragePath(url))
    .filter((path): path is string => path !== null)

  if (paths.length === 0) {
    return
  }

  const { error } = await supabase.storage.from(BUCKET_NAME).remove(paths)
  if (error) {
    console.error('Failed to delete images from Storage:', error)
  }
}

export function isStorageUrl(url: string): boolean {
  return url.startsWith('http') && url.includes(BUCKET_NAME)
}

export function isBase64(url: string): boolean {
  return url.startsWith('data:')
}

async function base64ToBlob(base64: string): Promise<Blob> {
  const res = await fetch(base64)
  return res.blob()
}

async function compressBlob(blob: Blob): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      let width = img.width
      let height = img.height
      if (width > MAX_WIDTH) {
        height = (height * MAX_WIDTH) / width
        width = MAX_WIDTH
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) { reject(new Error('Canvas not available')); return }
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob((b) => {
        if (b) resolve(b)
        else reject(new Error('Compression failed'))
      }, 'image/webp', QUALITY)
    }
    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = URL.createObjectURL(blob)
  })
}

export async function migrateBase64Image(base64: string, clothesId: string, index: number): Promise<string> {
  const originalBlob = await base64ToBlob(base64)
  const compressed = await compressBlob(originalBlob)
  const filename = `migrate-${Date.now()}-${index}.webp`
  const path = `${clothesId}/${filename}`

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(path, compressed, { contentType: 'image/webp', upsert: false })
  if (error) throw new Error(`Upload failed: ${error.message}`)

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path)
  return data.publicUrl
}
