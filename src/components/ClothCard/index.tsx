import { useNavigate } from 'react-router-dom'
import type { Clothes } from '../../types'
import { CATEGORY_ICONS } from '../../utils/constants'
import { formatCurrency, formatDate } from '../../utils/dateUtils'
import Icon from '../Icon'
import './index.css'

interface Props {
  clothes: Clothes
}

export default function ClothCard({ clothes }: Props) {
  const navigate = useNavigate()

  return (
    <div className="cloth-card" onClick={() => navigate(`/clothes/${clothes.id}`)}>
      <div className="cloth-card__image">
        {clothes.images.length > 0 ? (
          <img src={clothes.images[0]} alt={clothes.name} />
        ) : (
          <span className="cloth-card__placeholder"><Icon name={CATEGORY_ICONS[clothes.category]} size={32} /></span>
        )}
      </div>
      <div className="cloth-card__info">
        <div className="cloth-card__name">{clothes.name}</div>
        <div className="cloth-card__meta">
          <span className="cloth-card__category"><Icon name={CATEGORY_ICONS[clothes.category]} size={12} /> {clothes.category}</span>
          {clothes.brand && <span className="cloth-card__brand">{clothes.brand}</span>}
        </div>
        <div className="cloth-card__footer">
          {clothes.purchasePrice > 0 && (
            <span className="cloth-card__price">{formatCurrency(clothes.purchasePrice)}</span>
          )}
          {clothes.purchaseDate && (
            <span className="cloth-card__date">{formatDate(clothes.purchaseDate)}</span>
          )}
        </div>
      </div>
    </div>
  )
}
