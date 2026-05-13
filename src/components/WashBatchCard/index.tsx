import { useEffect, useRef, useState } from 'react'
import type { WashBatch } from '../../types'
import { formatDateRelative } from '../../utils/dateUtils'
import Icon from '../Icon'
import './index.css'

interface Props {
  batch: WashBatch
  clothNames: string[]
  onClick?: () => void
  clampClothesLines?: number
}

export default function WashBatchCard({ batch, clothNames, onClick, clampClothesLines }: Props) {
  const methodIcons: Record<string, 'machine' | 'hand' | 'dry' | 'wash'> = {
    '机洗': 'machine',
    '手洗': 'hand',
    '干洗': 'dry',
  }
  const clothesRef = useRef<HTMLDivElement | null>(null)
  const measurementRef = useRef<HTMLDivElement | null>(null)
  const [displayClothNames, setDisplayClothNames] = useState(clothNames)

  const renderMethodIcon = (method: string) => {
    const icon = methodIcons[method] || 'wash'
    return <Icon name={icon} size={14} className="wash-card__method-icon" />
  }

  useEffect(() => {
    if (!clampClothesLines) {
      setDisplayClothNames(clothNames)
      return
    }

    const measureVisibleNames = () => {
      const container = clothesRef.current
      const measurement = measurementRef.current
      if (!container || !measurement) return

      measurement.innerHTML = ''
      const baseHeight = container.clientHeight
      if (!baseHeight) {
        setDisplayClothNames(clothNames)
        return
      }

      const createTag = (name: string) => {
        const tag = document.createElement('span')
        tag.className = 'wash-card__cloth-tag'
        tag.textContent = name
        return tag
      }

      for (let index = 0; index < clothNames.length; index += 1) {
        measurement.appendChild(createTag(clothNames[index]))
        if (measurement.offsetHeight > baseHeight) {
          const visibleNames = clothNames.slice(0, index)

          if (visibleNames.length === 0) {
            setDisplayClothNames(['...'])
            measurement.innerHTML = ''
            return
          }

          let candidateNames = [...visibleNames.slice(0, -1), '...']
          measurement.innerHTML = ''
          candidateNames.forEach((name) => measurement.appendChild(createTag(name)))

          while (candidateNames.length > 1 && measurement.offsetHeight > baseHeight) {
            candidateNames = [...candidateNames.slice(0, -2), '...']
            measurement.innerHTML = ''
            candidateNames.forEach((name) => measurement.appendChild(createTag(name)))
          }

          setDisplayClothNames(candidateNames)
          measurement.innerHTML = ''
          return
        }
      }

      measurement.innerHTML = ''
      setDisplayClothNames(clothNames)
    }

    measureVisibleNames()

    const observer = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => measureVisibleNames())
      : null

    if (observer && clothesRef.current) {
      observer.observe(clothesRef.current)
    }

    return () => {
      observer?.disconnect()
    }
  }, [clothNames, clampClothesLines])

  const clothesClassName = ['wash-card__clothes', clampClothesLines ? 'wash-card__clothes--clamped' : ''].filter(Boolean).join(' ')

  const content = (
    <>
      <div className="wash-card__header">
        <span className="wash-card__date">{formatDateRelative(batch.washDate)}</span>
        <span className="wash-card__method">
          {renderMethodIcon(batch.washMethod)} {batch.washMethod}
        </span>
        <span className="wash-card__count">{clothNames.length} 件</span>
      </div>
      <div ref={clothesRef} className={clothesClassName}>
        {displayClothNames.map((name, i) => (
          <span key={i} className="wash-card__cloth-tag">{name}</span>
        ))}
      </div>
      {clampClothesLines && <div ref={measurementRef} className="wash-card__clothes wash-card__clothes--measure" aria-hidden="true" />}
      {batch.notes && <div className="wash-card__notes">{batch.notes}</div>}
    </>
  )

  if (onClick) {
    return (
      <button type="button" className="wash-card wash-card--interactive" onClick={onClick}>
        {content}
      </button>
    )
  }

  return (
    <div className="wash-card">
      {content}
    </div>
  )
}
