import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/Home'
import ClothesListPage from './pages/ClothesList'
import ClothesFormPage from './pages/ClothesForm'
import ClothesDetailPage from './pages/ClothesDetail'
import WashListPage from './pages/WashList'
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

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/clothes" element={<ClothesListPage />} />
          <Route path="/clothes/new" element={<ClothesFormPage />} />
          <Route path="/clothes/:id" element={<ClothesDetailPage />} />
          <Route path="/clothes/:id/edit" element={<ClothesFormPage />} />
          <Route path="/wash" element={<WashListPage />} />
          <Route path="/wash/new" element={<WashFormPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/migrate" element={<MigratePage />} />
          <Route path="/reminders" element={<RemindersPage />} />
          <Route path="/outfits" element={<OutfitsPage />} />
          <Route path="/outfits/new" element={<OutfitFormPage />} />
          <Route path="/outfits/:id/edit" element={<OutfitFormPage />} />
          <Route path="/outfit-sets" element={<OutfitSetsPage />} />
          <Route path="/outfit-sets/new" element={<OutfitSetFormPage />} />
          <Route path="/outfit-sets/:id/edit" element={<OutfitSetFormPage />} />
          <Route path="/outfit-calendar" element={<OutfitCalendarPage />} />
          <Route path="/mine" element={<MinePage />} />
          <Route path="/supabase-config" element={<SupabaseConfigPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
