import type { ClothesCategory, Season, Thickness, WashRequirement, WashMethod, ClothesStatus } from '../types'
import type { IconName } from '../components/Icon'

export const CATEGORIES: ClothesCategory[] = ['上衣', '裤子', '裙子', '外套', '内衣', '配饰', '鞋', '其他']

export const SEASONS: Season[] = ['春', '夏', '秋', '冬']

export const THICKNESS_OPTIONS: Thickness[] = ['薄', '适中', '厚', '加厚']

export const WASH_REQUIREMENTS: WashRequirement[] = ['水洗', '干洗', '手洗', '不可水洗']

export const MATERIALS = ['棉', '麻', '丝', '羊毛', '涤纶', '锦纶', '羊绒', '皮革', '牛仔', '雪纺', '莫代尔', '氨纶']

export const COLORS = ['黑', '白', '灰', '红', '橙', '黄', '绿', '蓝', '紫', '粉', '棕', '米', '卡其', '藏青']

export const WASH_METHODS: WashMethod[] = ['机洗', '手洗', '干洗']

export const STATUS_OPTIONS: { value: ClothesStatus; label: string }[] = [
  { value: 'active', label: '使用中' },
  { value: 'idle', label: '闲置' },
  { value: 'discarded', label: '已淘汰' },
  { value: 'donated', label: '已捐赠/转卖' },
]

export const DISCARD_REASONS = ['磨损', '过时', '不合身', '不喜欢', '其他']

export const WASH_LIFE_LIMITS: Record<string, number> = {
  '棉': 50, '麻': 40, '丝': 20, '羊毛': 30,
  '涤纶': 60, '锦纶': 60, '羊绒': 15, '皮革': 10,
  '牛仔': 50, '雪纺': 25, '莫代尔': 40, '氨纶': 50,
}

export const CATEGORY_ICONS: Record<ClothesCategory, IconName> = {
  '上衣': 'shirt',
  '裤子': 'pants',
  '裙子': 'dress',
  '外套': 'coat',
  '内衣': 'underwear',
  '配饰': 'bag',
  '鞋': 'shoes',
  '其他': 'tshirt',
}
