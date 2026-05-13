import type { IconName } from '../components/Icon'
import type { WeatherInfo } from '../types'

const CACHE_KEY = 'weather_cache'
const CACHE_DURATION = 30 * 60 * 1000

interface WeatherCache {
  data: WeatherInfo
  timestamp: number
}

function getCached(): WeatherInfo | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const cache: WeatherCache = JSON.parse(raw)
    if (Date.now() - cache.timestamp > CACHE_DURATION) return null
    return cache.data
  } catch {
    return null
  }
}

function setCache(data: WeatherInfo): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }))
  } catch {
    // ignore
  }
}

export async function fetchWeather(): Promise<WeatherInfo | null> {
  const cached = getCached()
  if (cached) return cached

  try {
    const city = await getCityByIP()
    if (!city) return null
    return await fetchWeatherByCityName(city)
  } catch (e) {
    console.error('Failed to fetch weather:', e)
    return null
  }
}

async function getCityByIP(): Promise<string | null> {
  try {
    const res = await fetch('https://ipapi.co/json/')
    if (!res.ok) return null
    const data = await res.json()
    return data.city || null
  } catch {
    return null
  }
}

export async function fetchWeatherByCityName(city: string): Promise<WeatherInfo | null> {
  try {
    const res = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`)
    if (!res.ok) return null
    const data = await res.json()
    const current = data.current_condition?.[0]
    if (!current) return null

    const info: WeatherInfo = {
      city,
      temperature: current.temp_C,
      weather: current.lang_zh?.[0]?.value || current.weatherDesc?.[0]?.value || '',
      wind: `${current.windspeedKmph}km/h`,
      humidity: current.humidity,
    }

    setCache(info)
    return info
  } catch (e) {
    console.error('Failed to fetch weather by city:', e)
    return null
  }
}

export function getWeatherIcon(weather: string): IconName {
  if (!weather) return 'cloudSun'
  if (weather.includes('晴') || weather.toLowerCase().includes('clear') || weather.toLowerCase().includes('sunny')) return 'sun'
  if (weather.includes('云') || weather.toLowerCase().includes('cloud')) return 'cloudSun'
  if (weather.includes('雨') || weather.toLowerCase().includes('rain')) return 'cloudRain'
  if (weather.includes('雪') || weather.toLowerCase().includes('snow')) return 'snowflake'
  if (weather.includes('雾') || weather.toLowerCase().includes('fog') || weather.toLowerCase().includes('mist')) return 'cloudFog'
  if (weather.includes('雷') || weather.toLowerCase().includes('thunder')) return 'cloudLightning'
  return 'cloudSun'
}
