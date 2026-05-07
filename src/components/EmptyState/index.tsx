import './index.css'

interface Props {
  icon: React.ReactNode
  title: string
  description: string
}

export default function EmptyState({ icon, title, description }: Props) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">{icon}</div>
      <div className="empty-state__title">{title}</div>
      <div className="empty-state__desc">{description}</div>
    </div>
  )
}
