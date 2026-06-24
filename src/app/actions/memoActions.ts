'use server'

import { revalidatePath } from 'next/cache'
import { v4 as uuidv4 } from 'uuid'
import { MemoFormData } from '@/types/memo'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { toMemo, toDbInsert, toDbUpdate, DbMemoRow } from '@/lib/memoMapper'

export async function getMemos() {
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase
    .from('memos')
    .select('*')
    .order('updated_at', { ascending: false })

  if (error) throw new Error(`메모 조회 실패: ${error.message}`)
  return (data as DbMemoRow[]).map(toMemo)
}

export async function createMemo(formData: MemoFormData) {
  const supabase = createServerSupabaseClient()
  const id = uuidv4()
  const payload = toDbInsert(formData, id)

  const { data, error } = await supabase.from('memos').insert(payload).select().single()

  if (error) throw new Error(`메모 생성 실패: ${error.message}`)
  revalidatePath('/')
  return toMemo(data as DbMemoRow)
}

export async function updateMemo(id: string, formData: MemoFormData) {
  const supabase = createServerSupabaseClient()
  const payload = toDbUpdate(formData)

  const { data, error } = await supabase
    .from('memos')
    .update(payload)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(`메모 수정 실패: ${error.message}`)
  revalidatePath('/')
  return toMemo(data as DbMemoRow)
}

export async function deleteMemo(id: string) {
  const supabase = createServerSupabaseClient()
  const { error } = await supabase.from('memos').delete().eq('id', id)

  if (error) throw new Error(`메모 삭제 실패: ${error.message}`)
  revalidatePath('/')
}

export async function clearAllMemos() {
  const supabase = createServerSupabaseClient()
  // uuid nil 값보다 크지 않은 uuid는 없으므로 전체 삭제와 동일
  const { error } = await supabase
    .from('memos')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000')

  if (error) throw new Error(`전체 메모 삭제 실패: ${error.message}`)
  revalidatePath('/')
}
