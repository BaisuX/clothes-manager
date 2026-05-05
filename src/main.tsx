import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DictionaryProvider } from './contexts/DictionaryContext'
import { WeatherProvider } from './contexts/WeatherContext'
import App from './App'
import './styles/global.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DictionaryProvider>
      <WeatherProvider>
        <App />
      </WeatherProvider>
    </DictionaryProvider>
  </StrictMode>,
)
