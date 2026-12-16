import { supabase } from '../lib/supabase'
import type { EventDraft, EventRow } from '../types'

function requireSupabase() {
  if (!supabase) throw new Error('Supabase chưa được cấu hình.')
  return supabase
}

export async function listEvents(): Promise<EventRow[]> {
  const { data, error } = await requireSupabase()
    .from('events')
    .select('*')
    .order('date')
    .order('start_time')
    .returns<EventRow[]>()
  if (error) throw error
  return data ?? []
}

export async function createEvent(userId: string, event: EventDraft) {
  const { error } = await requireSupabase()
    .from('events')
    .insert({ ...event, user_id: userId })
  if (error) throw error
}

export async function updateEvent(id: string, event: Partial<EventDraft>) {
  const { error } = await requireSupabase().from('events').update(event).eq('id', id)
  if (error) throw error
}

export async function setEventCompleted(id: string, isCompleted: boolean) {
  const { error } = await requireSupabase()
    .from('events')
    .update({ is_completed: isCompleted })
    .eq('id', id)
  if (error) throw error
}

export async function removeEvent(id: string) {
  const { error } = await requireSupabase().from('events').delete().eq('id', id)
  if (error) throw error
}
