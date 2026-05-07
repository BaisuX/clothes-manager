import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import InstallPrompt from '../InstallPrompt'
import './index.css'

const tabs = [
  { path: '/', label: '首页', icon: '🏠' },
  { path: '/clothes', label: '衣物', icon: '👚' },
  { path: '/outfits', label: '穿搭', icon: '👔' },
  { path: '/wash', label: '清洗', icon: '/icons/wash.svg', isSvg: true },
  { path: '/mine', label: '我的', icon: '👤' },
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
              {tab.isSvg ? (
                <img src={tab.icon} alt={tab.label} className="tab-icon-svg" />
              ) : (
                tab.icon
              )}
            </span>
            <span className="tab-label">{tab.label}</span>
          </NavLink>
        ))}
      </nav>
      <InstallPrompt />
    </div>
  )
}
