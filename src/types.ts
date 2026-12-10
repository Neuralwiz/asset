export type AssetRole =
  | 'character'
  | 'prop'
  | 'environment'
  | 'ui'
  | 'vfx'
  | 'material'
  | 'sprite'
  | 'concept'

export interface StyleBible {
  id: string
  name: string
  palette: string[]
  shapeLanguage: string
  materials: string
  lighting: string
  notes: string
  createdAt: string
}

export interface Asset {
  id: string
  role: AssetRole
  prompt: string
  imageUrl: string
  thumbnailUrl?: string
  styleBibleId?: string
  parentId?: string
  seed?: number
  createdAt: string
  metadata?: Record<string, unknown>
}
