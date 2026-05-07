export interface Clothes {
  id: string
  name: string
  images: string[]
  category: ClothesCategory
  brand: string
  purchaseDate: string
  purchasePrice: number
  purchaseChannel: string
  purchaseSource: string
  color: string
  size: string
  materials: string[]
  seasons: Season[]
  thickness: Thickness
  storageLocation: string
  washRequirement: WashRequirement
  notes: string
  status: ClothesStatus
  wearCount: number
  lastWornDate: string
  lastWashDate: string
  discardDate: string
  discardReason: string
  resalePrice: number
  createdAt: string
  updatedAt: string
}

export type ClothesCategory =
  | '上衣'
  | '裤子'
  | '裙子'
  | '外套'
  | '内衣'
  | '配饰'
  | '鞋'
  | '其他'

export type Season = '春' | '夏' | '秋' | '冬'

export type Thickness = '' | '薄' | '适中' | '厚' | '加厚'

export type WashRequirement = '' | '水洗' | '干洗' | '手洗' | '不可水洗'

export type ClothesStatus = 'active' | 'idle' | 'discarded' | 'donated'

export type WashMethod = '机洗' | '手洗' | '干洗'

export interface WashBatch {
  id: string
  clothesIds: string[]
  washDate: string
  washMethod: WashMethod
  waterTemperature: string
  usedFabricSoftener: boolean
  dried: boolean
  duration: number
  notes: string
  createdAt: string
  updatedAt: string
}

export interface ClothesFormData {
  name: string
  images: string[]
  category: ClothesCategory
  brand: string
  purchaseDate: string
  purchasePrice: string
  purchaseChannel: string
  purchaseSource: string
  color: string
  size: string
  materials: string[]
  seasons: Season[]
  thickness: Thickness
  storageLocation: string
  washRequirement: WashRequirement
  notes: string
  status: ClothesStatus
  discardDate: string
  discardReason: string
  resalePrice: string
}

export interface WashBatchFormData {
  clothesIds: string[]
  washDate: string
  washMethod: WashMethod
  waterTemperature: string
  usedFabricSoftener: boolean
  dried: boolean
  duration: string
  notes: string
}

export interface HomeStats {
  totalClothes: number
  totalValue: number
  recentWashes: WashBatch[]
}

export type BarStat = {
  label: string
  count: number
  value?: number
  color?: string
}

export type DictionaryType = 'categories' | 'materials' | 'colors' | 'seasons' | 'thicknessOptions' | 'washRequirements' | 'washMethods' | 'storageLocations' | 'purchaseSources' | 'userSettings'

export interface DictionaryItem {
  id: DictionaryType
  items: string[]
  createdAt: string
  updatedAt: string
}

export interface WeatherInfo {
  city: string
  temperature: string
  weather: string
  wind: string
  humidity?: string
}

export type OutfitScene = '' | '上班' | '休闲' | '运动' | '正式场合'

export interface Outfit {
  id: string
  clothesIds: string[]
  date: string
  weather: WeatherInfo | null
  scene: OutfitScene
  image: string
  notes: string
  createdAt: string
  updatedAt: string
}

export interface OutfitFormData {
  clothesIds: string[]
  date: string
  weather: WeatherInfo | null
  scene: OutfitScene
  image: string
  notes: string
}

export interface OutfitSet {
  id: string
  name: string
  clothesIds: string[]
  scene: OutfitScene
  seasonTags: Season[]
  minTemp: number | null
  maxTemp: number | null
  createdAt: string
  updatedAt: string
}

export interface OutfitSetFormData {
  name: string
  clothesIds: string[]
  scene: OutfitScene
  seasonTags: Season[]
  minTemp: string
  maxTemp: string
}

export interface UserSettings {
  city: string
  idleDaysThreshold: number
  washReminderDays: number
  theme: 'light' | 'auto'
}

export const DEFAULT_SETTINGS: UserSettings = {
  city: '',
  idleDaysThreshold: 90,
  washReminderDays: 7,
  theme: 'light',
}

export interface ExportData {
  version: string
  exportedAt: string
  clothes: Clothes[]
  washBatches: WashBatch[]
  outfits: Outfit[]
  outfitSets: OutfitSet[]
  dictionaries: DictionaryItem[]
}

export type ImportStrategy = 'merge' | 'overwrite' | 'append'

export type ImportPreview = {
  clothes: number
  washBatches: number
  outfits: number
  outfitSets: number
  dictionaries: number
}

export type ReminderSettings = {
  idleDaysThreshold: number
  washReminderDays: number
  wearCountReminder: number
}

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  idleDaysThreshold: 90,
  washReminderDays: 7,
  wearCountReminder: 3,
}
