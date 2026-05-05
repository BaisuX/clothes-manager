import { NavLink, Outlet } from 'react-router-dom'
import './index.css'

const tabs = [
  { path: '/', label: '首页', icon: '🏠' },
  { path: '/clothes', label: '衣物', icon: '👚' },
  { path: '/outfits', label: '穿搭', icon: '👔' },
  { path: '/wash', label: '清洗', icon: '🧺' },
  { path: '/mine', label: '我的', icon: '👤' },
]

export default function Layout() {
  return (
    <div className="layout">
      <main className="layout-main">
        <Outlet />
      </main>
      <nav className="layout-tabs">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            end={tab.path === '/'}
            className={({ isActive }) => `tab-item ${isActive ? 'tab-item--active' : ''}`}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
