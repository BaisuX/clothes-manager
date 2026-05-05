import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { ReactNode } from 'react'
import type { WeatherInfo } from '../types'
import { fetchWeather, fetchWeatherByCityName } from '../services/weatherService'

type WeatherContextType = {
  weather: WeatherInfo | null
  loading: boolean
  refresh: () => Promise<void>
  setCity: (city: string) => Promise<void>
}

const WeatherContext = createContext<WeatherContextType>({
  weather: null,
  loading: false,
  refresh: async () => {},
  setCity: async () => {},
})

export function WeatherProvider({ children }: { children: ReactNode }) {
  const [weather, setWeather] = useState<WeatherInfo | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const savedCity = localStorage.getItem('weather_city')
      if (savedCity) {
        const data = await fetchWeatherByCityName(savedCity)
        setWeather(data)
      } else {
        const data = await fetchWeather()
        setWeather(data)
      }
    } catch {
      setWeather(null)
    } finally {
      setLoading(false)
    }
  }, [])

  const setCity = useCallback(async (city: string) => {
    localStorage.setItem('weather_city', city)
    setLoading(true)
    try {
      const data = await fetchWeatherByCityName(city)
      setWeather(data)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return (
    <WeatherContext.Provider value={{ weather, loading, refresh: load, setCity }}>
      {children}
    </WeatherContext.Provider>
  )
}

export function useWeather() {
  return useContext(WeatherContext)
}
