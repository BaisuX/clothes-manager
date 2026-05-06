# 图片裁剪上传 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 上传衣物图片时先进入裁剪界面，用户自由矩形框选后裁剪压缩上传。

**Architecture:** 自建 ImageCrop 组件，canvas 绘制图片+遮罩+选区，Pointer Events 处理拖拽交互，imageService 新增裁剪+上传 Blob 函数，ClothesForm 逐张裁剪集成。

**Tech Stack:** React 19, Canvas API, Pointer Events, existing imageService

---

### Task 1: imageService 新增 cropImage 和 uploadBlob

**Files:**
- Modify: `src/services/imageService.ts`

- [ ] **Step 1: Add cropImage function**

Add after the `compressImage` function (line 47):

```ts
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
```

- [ ] **Step 2: Add uploadBlob function**

Add after the `uploadImage` function (line 67):

```ts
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
```

- [ ] **Step 3: Verify lint + build**

Run: `npm run lint && npm run build`
Expected: No errors

- [ ] **Step 4: Commit**

```bash
git add src/services/imageService.ts
git commit -m "feat: add cropImage and uploadBlob to imageService"
```

---

### Task 2: Create ImageCrop component

**Files:**
- Create: `src/components/ImageCrop/index.tsx`
- Create: `src/components/ImageCrop/index.css`

- [ ] **Step 1: Create ImageCrop component**

```tsx
import { useRef, useState, useEffect, useCallback } from 'react'
import { cropImage } from '../../services/imageService'
import './index.css'

interface Selection {
  x: number
  y: number
  width: number
  height: number
}

type DragType = 'create' | 'move' | 'resize-tl' | 'resize-tr' | 'resize-bl' | 'resize-br'

interface DragState {
  type: DragType
  startPointerX: number
  startPointerY: number
  startSelection: Selection
}

interface ImageCropProps {
  imageSrc: string
  onConfirm: (blob: Blob) => void
  onUseOriginal: () => void
  onCancel: () => void
}

const HANDLE_SIZE = 12
const MIN_SELECTION = 30

export default function ImageCrop({ imageSrc, onConfirm, onUseOriginal, onCancel }: ImageCropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const dragRef = useRef<DragState | null>(null)

  const [selection, setSelection] = useState<Selection | null>(null)
  const [displaySize, setDisplaySize] = useState({ width: 0, height: 0 })
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 })
  const [cropping, setCropping] = useState(false)

  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      imgRef.current = img
      setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight })
    }
    img.src = imageSrc
  }, [imageSrc])

  useEffect(() => {
    if (!imgRef.current || !containerRef.current) return

    const container = containerRef.current
    const containerWidth = container.clientWidth
    const img = imgRef.current
    const scale = containerWidth / img.naturalWidth
    const displayWidth = containerWidth
    const displayHeight = img.naturalHeight * scale

    setDisplaySize({ width: displayWidth, height: displayHeight })
  }, [naturalSize])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const img = imgRef.current
    if (!canvas || !img || displaySize.width === 0) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = displaySize.width
    canvas.height = displaySize.height

    ctx.drawImage(img, 0, 0, displaySize.width, displaySize.height)

    if (selection) {
      ctx.save()
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
      ctx.beginPath()
      ctx.rect(0, 0, displaySize.width, displaySize.height)
      ctx.moveTo(selection.x, selection.y)
      ctx.lineTo(selection.x, selection.y + selection.height)
      ctx.lineTo(selection.x + selection.width, selection.y + selection.height)
      ctx.lineTo(selection.x + selection.width, selection.y)
      ctx.closePath()
      ctx.fill('evenodd')
      ctx.restore()

      ctx.save()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.setLineDash([])
      ctx.strokeRect(selection.x, selection.y, selection.width, selection.height)

      const hs = HANDLE_SIZE
      ctx.fillStyle = '#fff'
      ctx.fillRect(selection.x - hs / 2, selection.y - hs / 2, hs, hs)
      ctx.fillRect(selection.x + selection.width - hs / 2, selection.y - hs / 2, hs, hs)
      ctx.fillRect(selection.x - hs / 2, selection.y + selection.height - hs / 2, hs, hs)
      ctx.fillRect(selection.x + selection.width - hs / 2, selection.y + selection.height - hs / 2, hs, hs)
      ctx.restore()
    }
  }, [selection, displaySize])

  useEffect(() => {
    draw()
  }, [draw])

  const getHitZone = (px: number, py: number): DragType | null => {
    if (!selection) return 'create'

    const { x, y, width, height } = selection
    const hs = HANDLE_SIZE

    if (Math.abs(px - x) < hs && Math.abs(py - y) < hs) return 'resize-tl'
    if (Math.abs(px - (x + width)) < hs && Math.abs(py - y) < hs) return 'resize-tr'
    if (Math.abs(px - x) < hs && Math.abs(py - (y + height)) < hs) return 'resize-bl'
    if (Math.abs(px - (x + width)) < hs && Math.abs(py - (y + height)) < hs) return 'resize-br'

    if (px >= x && px <= x + width && py >= y && py <= y + height) return 'move'

    return 'create'
  }

  const clampSelection = (sel: Selection): Selection => {
    let { x, y, width, height } = sel
    if (width < MIN_SELECTION) width = MIN_SELECTION
    if (height < MIN_SELECTION) height = MIN_SELECTION
    if (x < 0) x = 0
    if (y < 0) y = 0
    if (x + width > displaySize.width) x = displaySize.width - width
    if (y + height > displaySize.height) y = displaySize.height - height
    if (x < 0) { x = 0; width = displaySize.width }
    if (y < 0) { y = 0; height = displaySize.height }
    return { x, y, width, height }
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top

    const type = getHitZone(px, py)
    dragRef.current = {
      type,
      startPointerX: px,
      startPointerY: py,
      startSelection: selection
        ? { ...selection }
        : { x: px, y: py, width: 0, height: 0 },
    }

    canvas.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current
    if (!drag) return

    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top

    const dx = px - drag.startPointerX
    const dy = py - drag.startPointerY
    const start = drag.startSelection

    let newSel: Selection

    switch (drag.type) {
      case 'create': {
        const x = dx >= 0 ? start.x : start.x + dx
        const y = dy >= 0 ? start.y : start.y + dy
        const width = Math.abs(dx)
        const height = Math.abs(dy)
        newSel = { x, y, width, height }
        break
      }
      case 'move': {
        newSel = {
          x: start.x + dx,
          y: start.y + dy,
          width: start.width,
          height: start.height,
        }
        break
      }
      case 'resize-tl': {
        newSel = {
          x: start.x + dx,
          y: start.y + dy,
          width: start.width - dx,
          height: start.height - dy,
        }
        if (newSel.width < MIN_SELECTION) {
          newSel.x = start.x + start.width - MIN_SELECTION
          newSel.width = MIN_SELECTION
        }
        if (newSel.height < MIN_SELECTION) {
          newSel.y = start.y + start.height - MIN_SELECTION
          newSel.height = MIN_SELECTION
        }
        break
      }
      case 'resize-tr': {
        newSel = {
          x: start.x,
          y: start.y + dy,
          width: start.width + dx,
          height: start.height - dy,
        }
        if (newSel.width < MIN_SELECTION) newSel.width = MIN_SELECTION
        if (newSel.height < MIN_SELECTION) {
          newSel.y = start.y + start.height - MIN_SELECTION
          newSel.height = MIN_SELECTION
        }
        break
      }
      case 'resize-bl': {
        newSel = {
          x: start.x + dx,
          y: start.y,
          width: start.width - dx,
          height: start.height + dy,
        }
        if (newSel.width < MIN_SELECTION) {
          newSel.x = start.x + start.width - MIN_SELECTION
          newSel.width = MIN_SELECTION
        }
        if (newSel.height < MIN_SELECTION) newSel.height = MIN_SELECTION
        break
      }
      case 'resize-br': {
        newSel = {
          x: start.x,
          y: start.y,
          width: start.width + dx,
          height: start.height + dy,
        }
        if (newSel.width < MIN_SELECTION) newSel.width = MIN_SELECTION
        if (newSel.height < MIN_SELECTION) newSel.height = MIN_SELECTION
        break
      }
    }

    setSelection(clampSelection(newSel))
  }

  const handlePointerUp = () => {
    dragRef.current = null
  }

  const handleConfirm = async () => {
    if (!selection || cropping) return
    setCropping(true)
    try {
      const blob = await cropImage(imageSrc, selection, displaySize, naturalSize)
      onConfirm(blob)
    } catch (err) {
      console.error('裁剪失败:', err)
    } finally {
      setCropping(false)
    }
  }

  const hasValidSelection = selection !== null && selection.width >= MIN_SELECTION && selection.height >= MIN_SELECTION

  return (
    <div className="image-crop-overlay">
      <div className="image-crop-header">
        <button className="image-crop-cancel" onClick={onCancel}>✕</button>
        <span className="image-crop-title">裁剪图片</span>
        <div />
      </div>
      <div className="image-crop-body" ref={containerRef}>
        <canvas
          ref={canvasRef}
          className="image-crop-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          style={{ touchAction: 'none' }}
        />
      </div>
      <div className="image-crop-footer">
        <button
          className="image-crop-confirm"
          onClick={handleConfirm}
          disabled={!hasValidSelection || cropping}
        >
          {cropping ? '裁剪中...' : '确认裁剪'}
        </button>
        <button className="image-crop-original" onClick={onUseOriginal}>
          使用原图
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create ImageCrop CSS**

```css
.image-crop-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  background: #000;
}

.image-crop-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: rgba(0, 0, 0, 0.8);
  color: #fff;
}

.image-crop-cancel {
  background: none;
  border: none;
  color: #fff;
  font-size: 20px;
  cursor: pointer;
  padding: 4px;
}

.image-crop-title {
  font-size: 16px;
  font-weight: 600;
}

.image-crop-body {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 16px;
}

.image-crop-canvas {
  max-width: 100%;
  cursor: crosshair;
}

.image-crop-footer {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  background: rgba(0, 0, 0, 0.8);
}

.image-crop-confirm {
  width: 100%;
  height: 46px;
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}

.image-crop-confirm:disabled {
  opacity: 0.4;
}

.image-crop-original {
  width: 100%;
  height: 40px;
  background: transparent;
  color: rgba(255, 255, 255, 0.7);
  border: none;
  font-size: 14px;
  cursor: pointer;
}
```

- [ ] **Step 3: Verify lint + build**

Run: `npm run lint && npm run build`
Expected: No errors

- [ ] **Step 4: Commit**

```bash
git add src/components/ImageCrop/
git commit -m "feat: add ImageCrop component with canvas-based selection"
```

---

### Task 3: Integrate ImageCrop into ClothesForm

**Files:**
- Modify: `src/pages/ClothesForm/index.tsx`

- [ ] **Step 1: Add cropState and modify imports**

At the top of `ClothesFormPage`, after the existing imports, add the ImageCrop import and crop state type:

Add import after line 8 (`import { uploadImage, deleteImage, isStorageUrl } from '../../services/imageService'`):

```ts
import { uploadBlob, compressImage } from '../../services/imageService'
import ImageCrop from '../../components/ImageCrop'
```

Remove the `uploadImage` from the existing import on line 8, changing it to:

```ts
import { deleteImage, isStorageUrl } from '../../services/imageService'
```

Add cropState type after the imports (before `emptyForm`):

```ts
interface CropState {
  file: File
  objectUrl: string
  remaining: File[]
}
```

- [ ] **Step 2: Add crop state and handlers inside ClothesFormPage**

After line 43 (`const [uploading, setUploading] = useState(false)`), add:

```ts
const [cropState, setCropState] = useState<CropState | null>(null)
```

Replace the entire `handleImageUpload` function (lines 90-111) with:

```ts
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    const remaining = 5 - form.images.length
    if (remaining <= 0) return

    const fileList = Array.from(files).slice(0, remaining)
    const firstFile = fileList[0]
    const restFiles = fileList.slice(1)

    setCropState({
      file: firstFile,
      objectUrl: URL.createObjectURL(firstFile),
      remaining: restFiles,
    })
  }

  const handleCropConfirm = async (blob: Blob) => {
    if (!cropState) return
    setUploading(true)
    try {
      const url = await uploadBlob(blob, clothesId)
      setForm((prev) => ({ ...prev, images: [...prev.images, url] }))
      processNextFile()
    } catch (err) {
      console.error('图片上传失败:', err)
      setErrors({ _form: '图片上传失败，请重试' })
      setUploading(false)
    }
  }

  const handleCropUseOriginal = async () => {
    if (!cropState) return
    setUploading(true)
    try {
      const blob = await compressImage(cropState.file)
      const url = await uploadBlob(blob, clothesId)
      setForm((prev) => ({ ...prev, images: [...prev.images, url] }))
      processNextFile()
    } catch (err) {
      console.error('图片上传失败:', err)
      setErrors({ _form: '图片上传失败，请重试' })
      setUploading(false)
    }
  }

  const handleCropCancel = () => {
    if (cropState?.objectUrl) URL.revokeObjectURL(cropState.objectUrl)
    setCropState(null)
    setUploading(false)
  }

  const processNextFile = () => {
    if (cropState?.objectUrl) URL.revokeObjectURL(cropState.objectUrl)
    const next = cropState?.remaining
    if (next && next.length > 0) {
      const file = next[0]
      setCropState({
        file,
        objectUrl: URL.createObjectURL(file),
        remaining: next.slice(1),
      })
    } else {
      setCropState(null)
      setUploading(false)
    }
  }
```

- [ ] **Step 3: Add ImageCrop render at the end of ClothesFormPage return**

Before the closing `</div>` of `clothes-form-page` (before line 408 `<div className="form-bottom-space" />`), add:

```tsx
      {cropState && (
        <ImageCrop
          imageSrc={cropState.objectUrl}
          onConfirm={handleCropConfirm}
          onUseOriginal={handleCropUseOriginal}
          onCancel={handleCropCancel}
        />
      )}
```

- [ ] **Step 4: Remove uploadImage import fully**

Make sure line 8 no longer imports `uploadImage`. The final import should be:

```ts
import { deleteImage, isStorageUrl } from '../../services/imageService'
import { uploadBlob, compressImage } from '../../services/imageService'
```

These can be combined into one import:

```ts
import { uploadBlob, compressImage, deleteImage, isStorageUrl } from '../../services/imageService'
```

- [ ] **Step 5: Verify lint + build**

Run: `npm run lint && npm run build`
Expected: No errors

- [ ] **Step 6: Manual test**

Run: `npm run dev`
Test:
1. Go to add clothes page
2. Select 1 image → should see crop overlay
3. Drag to create selection → confirm → image appears in form
4. Select multiple images → should crop one by one
5. Click "使用原图" → uploads full image
6. Click "✕" → cancels, no image added

- [ ] **Step 7: Commit**

```bash
git add src/pages/ClothesForm/index.tsx
git commit -m "feat: integrate ImageCrop into ClothesForm for upload with crop"
```
