import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import InstallPrompt from '../InstallPrompt'
import Icon from '../Icon'
import './index.css'

const tabs = [
  { path: '/', label: '首页', icon: 'home' as const },
  { path: '/clothes', label: '衣物', icon: 'clothes' as const },
  { path: '/outfits', label: '穿搭', icon: 'outfit' as const },
  { path: '/wash', label: '清洗', icon: 'wash' as const },
  { path: '/mine', label: '我的', icon: 'user' as const },
]

export default function Layout() {
  const location = useLocation()

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        window.dispatchEvent(new CustomEvent('app:focus'))
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])

  return (
    <div className="layout">
      <main className="layout-main" key={location.pathname}>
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
            <span className="tab-icon">
              <Icon name={tab.icon} size={22} />
            </span>
            <span className="tab-label">{tab.label}</span>
          </NavLink>
        ))}
      </nav>
      <InstallPrompt />
    </div>
  )
}
