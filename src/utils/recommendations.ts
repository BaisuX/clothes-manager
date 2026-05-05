import type { OutfitSet, Clothes, WeatherInfo, Season } from '../types'

function getCurrentSeason(): Season {
  const month = new Date().getMonth() + 1
  if (month >= 3 && month <= 5) return '春'
  if (month >= 6 && month <= 8) return '夏'
  if (month >= 9 && month <= 11) return '秋'
  return '冬'
}

export function recommendOutfitSets(
  sets: OutfitSet[],
  weather: WeatherInfo | null
): OutfitSet[] {
  if (!weather) return sets.slice(0, 3)

  const temp = parseInt(weather.temperature)
  if (isNaN(temp)) return sets.slice(0, 3)

  const season = getCurrentSeason()

  return sets
    .filter((set) => {
      if (set.minTemp !== null && temp < set.minTemp) return false
      if (set.maxTemp !== null && temp > set.maxTemp) return false
      if (set.seasonTags.length > 0 && !set.seasonTags.includes(season)) return false
      return true
    })
    .slice(0, 3)
}

export function recommendClothesByWeather(
  clothes: Clothes[],
  weather: WeatherInfo | null
): Clothes[] {
  if (!weather) return clothes.filter((c) => c.status === 'active').slice(0, 5)

  const temp = parseInt(weather.temperature)
  if (isNaN(temp)) return clothes.filter((c) => c.status === 'active').slice(0, 5)

  const season = getCurrentSeason()

  return clothes
    .filter((c) => c.status === 'active')
    .filter((c) => {
      if (c.seasons.length > 0 && !c.seasons.includes(season)) return false
      if (temp < 10 && c.thickness === '薄') return false
      if (temp > 25 && c.thickness === '厚') return false
      return true
    })
    .slice(0, 5)
}
