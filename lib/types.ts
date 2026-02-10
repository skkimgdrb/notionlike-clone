export interface NotionPage {
  id: string
  title: string
  icon?: string
  coverImage?: string
  content: NotionBlock[]
  parentId?: string
  children: string[]
  createdAt: string
  updatedAt: string
  isFavorite: boolean
}

export type BlockType =
  | "text"
  | "heading1"
  | "heading2"
  | "heading3"
  | "bulleted-list"
  | "numbered-list"
  | "to-do"
  | "toggle"
  | "quote"
  | "divider"
  | "callout"

export interface NotionBlock {
  id: string
  type: BlockType
  content: string
  checked?: boolean
  children?: NotionBlock[]
}
