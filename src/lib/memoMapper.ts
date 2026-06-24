import { Memo, MemoFormData } from '@/types/memo'

export interface DbMemoRow {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  created_at: string
  updated_at: string
}

export function toMemo(row: DbMemoRow): Memo {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    category: row.category,
    tags: row.tags,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function toDbInsert(formData: MemoFormData, id: string): Omit<DbMemoRow, 'created_at' | 'updated_at'> {
  return {
    id,
    title: formData.title,
    content: formData.content,
    category: formData.category,
    tags: formData.tags,
  }
}

export function toDbUpdate(formData: MemoFormData): Pick<DbMemoRow, 'title' | 'content' | 'category' | 'tags'> {
  return {
    title: formData.title,
    content: formData.content,
    category: formData.category,
    tags: formData.tags,
  }
}
