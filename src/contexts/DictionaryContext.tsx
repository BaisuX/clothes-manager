import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { ReactNode } from 'react'
import type { ClothesCategory, Season, Thickness, WashRequirement, WashMethod, ReminderSettings } from '../types'
import { DEFAULT_REMINDER_SETTINGS } from '../types'
import { fetchAllDictionaries } from '../services/dictionaryService'

const DEFAULT_CATEGORIES: ClothesCategory[] = ['上衣', '裤子', '裙子', '外套', '内衣', '配饰', '鞋', '其他']
const DEFAULT_MATERIALS = ['棉', '麻', '丝', '羊毛', '涤纶', '锦纶', '羊绒', '皮革', '牛仔', '雪纺', '莫代尔', '氨纶']
const DEFAULT_COLORS = ['黑', '白', '灰', '红', '橙', '黄', '绿', '蓝', '紫', '粉', '棕', '米', '卡其', '藏青']
const DEFAULT_SEASONS: Season[] = ['春', '夏', '秋', '冬']
const DEFAULT_THICKNESS: Thickness[] = ['薄', '适中', '厚', '加厚']
const DEFAULT_WASH_REQUIREMENTS: WashRequirement[] = ['水洗', '干洗', '手洗', '不可水洗']
const DEFAULT_WASH_METHODS: WashMethod[] = ['机洗', '手洗', '干洗']

const DEFAULT_STORAGE_LOCATIONS = ['主卧衣柜', '次卧衣柜', '衣帽间', '鞋柜', '玄关柜', '储物间']
const DEFAULT_PURCHASE_SOURCES = ['线上', '线下专柜', '二手平台', '海外代购', '朋友赠送']

type DictionaryState = {
  categories: ClothesCategory[]
  materials: string[]
  colors: string[]
  seasons: Season[]
  thicknessOptions: Thickness[]
  washRequirements: WashRequirement[]
  washMethods: WashMethod[]
  storageLocations: string[]
  purchaseSources: string[]
  reminderSettings: ReminderSettings
}

const defaultState: DictionaryState = {
  categories: DEFAULT_CATEGORIES,
  materials: DEFAULT_MATERIALS,
  colors: DEFAULT_COLORS,
  seasons: DEFAULT_SEASONS,
  thicknessOptions: DEFAULT_THICKNESS,
  washRequirements: DEFAULT_WASH_REQUIREMENTS,
  washMethods: DEFAULT_WASH_METHODS,
  storageLocations: DEFAULT_STORAGE_LOCATIONS,
  purchaseSources: DEFAULT_PURCHASE_SOURCES,
  reminderSettings: DEFAULT_REMINDER_SETTINGS,
}

type DictionaryContextType = {
  dictionaries: DictionaryState
  loading: boolean
  refresh: () => Promise<void>
}

const DictionaryContext = createContext<DictionaryContextType>({
  dictionaries: defaultState,
  loading: false,
  refresh: async () => {},
})

function parseReminderSettings(items: string[] | undefined): ReminderSettings {
  if (!items || items.length === 0) return DEFAULT_REMINDER_SETTINGS
  try {
    return JSON.parse(items[0]) as ReminderSettings
  } catch {
    return DEFAULT_REMINDER_SETTINGS
  }
}

export function DictionaryProvider({ children }: { children: ReactNode }) {
  const [dictionaries, setDictionaries] = useState<DictionaryState>(defaultState)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const items = await fetchAllDictionaries()
      const map = new Map(items.map((d) => [d.id, d.items]))
      setDictionaries({
        categories: (map.get('categories') as ClothesCategory[]) || DEFAULT_CATEGORIES,
        materials: map.get('materials') || DEFAULT_MATERIALS,
        colors: map.get('colors') || DEFAULT_COLORS,
        seasons: (map.get('seasons') as Season[]) || DEFAULT_SEASONS,
        thicknessOptions: (map.get('thicknessOptions') as Thickness[]) || DEFAULT_THICKNESS,
        washRequirements: (map.get('washRequirements') as WashRequirement[]) || DEFAULT_WASH_REQUIREMENTS,
        washMethods: (map.get('washMethods') as WashMethod[]) || DEFAULT_WASH_METHODS,
        storageLocations: map.get('storageLocations') || DEFAULT_STORAGE_LOCATIONS,
        purchaseSources: map.get('purchaseSources') || DEFAULT_PURCHASE_SOURCES,
        reminderSettings: parseReminderSettings(map.get('userSettings') as string[] | undefined),
      })
    } catch {
      setDictionaries(defaultState)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return (
    <DictionaryContext.Provider value={{ dictionaries, loading, refresh: load }}>
      {children}
    </DictionaryContext.Provider>
  )
}

export function useDictionary() {
  return useContext(DictionaryContext)
}
