import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DictionaryProvider } from './contexts/DictionaryContext'
import { WeatherProvider } from './contexts/WeatherContext'
import App from './App'

export function mountApp(rootElement: HTMLElement): void {
  createRoot(rootElement).render(
    <StrictMode>
      <DictionaryProvider>
        <WeatherProvider>
          <App />
        </WeatherProvider>
      </DictionaryProvider>
    </StrictMode>,
  )
}
