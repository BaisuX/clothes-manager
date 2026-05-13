import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/Home'
import ClothesListPage from './pages/ClothesList'
import ClothesFormPage from './pages/ClothesForm'
import ClothesDetailPage from './pages/ClothesDetail'
import WashListPage from './pages/WashList'
import WashDetailPage from './pages/WashDetail'
import WashFormPage from './pages/WashForm'
import StatsPage from './pages/Stats'
import SettingsPage from './pages/Settings'
import MigratePage from './pages/Migrate'
import RemindersPage from './pages/Reminders'
import OutfitsPage from './pages/Outfits'
import OutfitFormPage from './pages/OutfitForm'
import OutfitSetsPage from './pages/OutfitSets'
import OutfitSetFormPage from './pages/OutfitSetForm'
import OutfitCalendarPage from './pages/OutfitCalendar'
import MinePage from './pages/Mine'
import SupabaseConfigPage from './pages/SupabaseConfig'
import { hasSupabaseConfig } from './services/supabase'

function RequireConfig({ children }: { children: React.ReactNode }) {
  if (!hasSupabaseConfig()) {
    return <Navigate to="/supabase-config" replace />
  }
  return <>{children}</>
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/supabase-config" element={<SupabaseConfigPage />} />
        <Route element={<Layout />}>
          <Route path="/" element={<RequireConfig><HomePage /></RequireConfig>} />
          <Route path="/clothes" element={<RequireConfig><ClothesListPage /></RequireConfig>} />
          <Route path="/clothes/new" element={<RequireConfig><ClothesFormPage /></RequireConfig>} />
          <Route path="/clothes/:id" element={<RequireConfig><ClothesDetailPage /></RequireConfig>} />
          <Route path="/clothes/:id/edit" element={<RequireConfig><ClothesFormPage /></RequireConfig>} />
          <Route path="/wash" element={<RequireConfig><WashListPage /></RequireConfig>} />
          <Route path="/wash/:id" element={<RequireConfig><WashDetailPage /></RequireConfig>} />
          <Route path="/wash/new" element={<RequireConfig><WashFormPage /></RequireConfig>} />
          <Route path="/wash/:id/edit" element={<RequireConfig><WashFormPage /></RequireConfig>} />
          <Route path="/stats" element={<RequireConfig><StatsPage /></RequireConfig>} />
          <Route path="/settings" element={<RequireConfig><SettingsPage /></RequireConfig>} />
          <Route path="/migrate" element={<RequireConfig><MigratePage /></RequireConfig>} />
          <Route path="/reminders" element={<RequireConfig><RemindersPage /></RequireConfig>} />
          <Route path="/outfits" element={<RequireConfig><OutfitsPage /></RequireConfig>} />
          <Route path="/outfits/new" element={<RequireConfig><OutfitFormPage /></RequireConfig>} />
          <Route path="/outfits/:id/edit" element={<RequireConfig><OutfitFormPage /></RequireConfig>} />
          <Route path="/outfit-sets" element={<RequireConfig><OutfitSetsPage /></RequireConfig>} />
          <Route path="/outfit-sets/new" element={<RequireConfig><OutfitSetFormPage /></RequireConfig>} />
          <Route path="/outfit-sets/:id/edit" element={<RequireConfig><OutfitSetFormPage /></RequireConfig>} />
          <Route path="/outfit-calendar" element={<RequireConfig><OutfitCalendarPage /></RequireConfig>} />
          <Route path="/mine" element={<RequireConfig><MinePage /></RequireConfig>} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
