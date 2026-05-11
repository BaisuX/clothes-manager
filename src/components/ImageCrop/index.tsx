import { useRef, useState, useEffect, useCallback } from 'react'
import { cropImage } from '../../services/imageService'
import Icon from '../Icon'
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
  uploading?: boolean
}

const HANDLE_SIZE = 12
const MIN_SELECTION = 30

export default function ImageCrop({ imageSrc, onConfirm, onUseOriginal, onCancel, uploading }: ImageCropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const dragRef = useRef<DragState | null>(null)

  const [selection, setSelection] = useState<Selection | null>(null)
  const [displaySize, setDisplaySize] = useState({ width: 0, height: 0 })
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 })
  const [cropping, setCropping] = useState(false)
  const [cursorStyle, setCursorStyle] = useState('crosshair')
  const [cropError, setCropError] = useState('')
  const [imgLoaded, setImgLoaded] = useState(false)

  useEffect(() => {
    const img = new Image()
    setImgLoaded(false)
    setCropError('')
    img.onload = () => {
      imgRef.current = img
      setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight })
      setImgLoaded(true)
    }
    img.onerror = () => setCropError('图片加载失败')
    img.src = imageSrc
  }, [imageSrc])

  useEffect(() => {
    if (!imgRef.current || !containerRef.current) return

    const container = containerRef.current
    const img = imgRef.current

    const updateSize = () => {
      const containerWidth = container.clientWidth
      const containerHeight = container.clientHeight
      const scaleByWidth = containerWidth / img.naturalWidth
      const scaleByHeight = containerHeight / img.naturalHeight
      const scale = Math.min(scaleByWidth, scaleByHeight)

      setDisplaySize({
        width: Math.round(img.naturalWidth * scale),
        height: Math.round(img.naturalHeight * scale),
      })
    }

    updateSize()

    const observer = new ResizeObserver(updateSize)
    observer.observe(container)
    return () => observer.disconnect()
  }, [naturalSize])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || displaySize.width === 0) return
    canvas.width = displaySize.width
    canvas.height = displaySize.height
  }, [displaySize])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const img = imgRef.current
    if (!canvas || !img || displaySize.width === 0) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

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

  const getHitZone = (px: number, py: number): DragType => {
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
    if (!dragRef.current) {
      const canvas = canvasRef.current
      if (canvas) {
        const rect = canvas.getBoundingClientRect()
        const px = e.clientX - rect.left
        const py = e.clientY - rect.top
        const zone = getHitZone(px, py)
        if (zone === 'move') setCursorStyle('move')
        else if (zone.startsWith('resize-tl') || zone.startsWith('resize-br')) setCursorStyle('nwse-resize')
        else if (zone.startsWith('resize-tr') || zone.startsWith('resize-bl')) setCursorStyle('nesw-resize')
        else setCursorStyle('crosshair')
      }
      return
    }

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

  const handlePointerUp = (e: React.PointerEvent) => {
    const drag = dragRef.current
    if (drag && drag.type === 'create') {
      const canvas = canvasRef.current
      if (canvas) {
        const rect = canvas.getBoundingClientRect()
        const px = e.clientX - rect.left
        const py = e.clientY - rect.top
        const dx = Math.abs(px - drag.startPointerX)
        const dy = Math.abs(py - drag.startPointerY)
        if (dx < 5 && dy < 5) {
          setSelection(null)
        }
      }
    }
    dragRef.current = null
  }

  const handleConfirm = async () => {
    if (!selection || cropping) return
    setCropError('')
    setCropping(true)
    try {
      const blob = await cropImage(imageSrc, selection, displaySize, naturalSize)
      onConfirm(blob)
    } catch {
      setCropError('裁剪失败，请重试')
    } finally {
      setCropping(false)
    }
  }

  const hasValidSelection = selection !== null && selection.width >= MIN_SELECTION && selection.height >= MIN_SELECTION

  return (
    <div className="image-crop-overlay">
      <div className="image-crop-header">
        <button className="image-crop-cancel" onClick={onCancel}><Icon name="close" size={20} /></button>
        <span className="image-crop-title">裁剪图片</span>
        <div />
      </div>
      <div className="image-crop-body" ref={containerRef}>
        {imgLoaded ? (
          <canvas
            ref={canvasRef}
            className="image-crop-canvas"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            style={{ touchAction: 'none', cursor: cursorStyle }}
          />
        ) : (
          <div className="image-crop-loading">
            {cropError || '加载中...'}
          </div>
        )}
      </div>
      <div className="image-crop-footer">
        {cropError && <div className="image-crop-error">{cropError}</div>}
        <button
          className="image-crop-confirm"
          onClick={handleConfirm}
          disabled={!hasValidSelection || cropping || uploading}
        >
          {cropping || uploading ? '处理中...' : '确认裁剪'}
        </button>
        <button className="image-crop-original" onClick={onUseOriginal} disabled={uploading}>
          使用原图
        </button>
      </div>
    </div>
  )
}
