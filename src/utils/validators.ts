import type { ClothesFormData } from '../types'

export interface ValidationErrors {
  [key: string]: string
}

export function validateClothesForm(data: ClothesFormData): ValidationErrors {
  const errors: ValidationErrors = {}

  if (!data.name.trim()) {
    errors.name = '请输入衣物名称'
  }

  if (!data.category) {
    errors.category = '请选择品类'
  }

  if (data.materials.length === 0) {
    errors.materials = '请选择至少一种材质'
  }

  if (data.purchasePrice && isNaN(Number(data.purchasePrice))) {
    errors.purchasePrice = '请输入有效价格'
  }

  return errors
}
