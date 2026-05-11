import type { WashBatch } from '../../types'
import { formatDateRelative } from '../../utils/dateUtils'
import Icon from '../Icon'
import './index.css'

interface Props {
  batch: WashBatch
  clothNames: string[]
}

export default function WashBatchCard({ batch, clothNames }: Props) {
  const methodIcons: Record<string, 'machine' | 'hand' | 'dry' | 'wash'> = {
    '机洗': 'machine',
    '手洗': 'hand',
    '干洗': 'dry',
  }

  const renderMethodIcon = (method: string) => {
    const icon = methodIcons[method] || 'wash'
    return <Icon name={icon} size={14} className="wash-card__method-icon" />
  }

  return (
    <div className="wash-card">
      <div className="wash-card__header">
        <span className="wash-card__date">{formatDateRelative(batch.washDate)}</span>
        <span className="wash-card__method">
          {renderMethodIcon(batch.washMethod)} {batch.washMethod}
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
