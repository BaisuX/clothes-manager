import type { WashBatch } from '../../types'
import { formatDateRelative } from '../../utils/dateUtils'
import './index.css'

interface Props {
  batch: WashBatch
  clothNames: string[]
}

export default function WashBatchCard({ batch, clothNames }: Props) {
  const methodIcons: Record<string, string> = {
    '机洗': '🔄',
    '手洗': '🖐️',
    '干洗': '🧴',
  }

  return (
    <div className="wash-card">
      <div className="wash-card__header">
        <span className="wash-card__date">{formatDateRelative(batch.washDate)}</span>
        <span className="wash-card__method">
          {methodIcons[batch.washMethod] || '🧺'} {batch.washMethod}
        </span>
        <span className="wash-card__count">{clothNames.length} 件</span>
      </div>
      <div className="wash-card__clothes">
        {clothNames.map((name, i) => (
          <span key={i} className="wash-card__cloth-tag">{name}</span>
        ))}
      </div>
      {batch.notes && <div className="wash-card__notes">{batch.notes}</div>}
    </div>
  )
}
