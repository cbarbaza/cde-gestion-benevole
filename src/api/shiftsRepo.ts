import type { Shift, Signup } from '@/domain/types'
import { supabase } from './supabase'

// The only module that knows the database column names (French) and maps them to domain types.

type ExtraShiftRow = { id: string; date: string; label: string; signups_blocked: boolean }
type SignupRow = {
  id: string
  shift_id: string
  prenom: string
  premiere: boolean
  avec_enfant: boolean
}

export type NewSignup = Omit<Signup, 'id'>

const toSignup = (row: SignupRow): Signup => ({
  id: row.id,
  firstName: row.prenom,
  isNovice: row.premiere,
  withChild: row.avec_enfant,
})

const toShift = (row: ExtraShiftRow): Omit<Shift, 'auto'> => ({
  id: row.id,
  date: row.date,
  label: row.label,
  blocked: row.signups_blocked,
})

export async function listExtraShifts(): Promise<Omit<Shift, 'auto'>[]> {
  const { data, error } = await supabase.from('extra_shifts').select().returns<ExtraShiftRow[]>()
  if (error) throw error
  return data.map(toShift)
}

/** Signups grouped by shift id, oldest first. */
export async function listSignups(): Promise<Record<string, Signup[]>> {
  const { data, error } = await supabase
    .from('signups')
    .select()
    .order('created_at')
    .returns<SignupRow[]>()
  if (error) throw error
  const byShift: Record<string, Signup[]> = {}
  for (const row of data) (byShift[row.shift_id] ??= []).push(toSignup(row))
  return byShift
}

export async function addExtraShift(
  date: string,
  label: string,
  blocked: boolean,
): Promise<Omit<Shift, 'auto'>> {
  const row = {
    id: `${date}-${crypto.randomUUID().slice(0, 8)}`,
    date,
    label,
    signups_blocked: blocked,
  }
  const { error } = await supabase.from('extra_shifts').insert(row)
  if (error) throw error
  return toShift(row)
}

export async function addSignup(shiftId: string, signup: NewSignup): Promise<Signup> {
  const { data, error } = await supabase
    .from('signups')
    .insert({
      shift_id: shiftId,
      prenom: signup.firstName,
      premiere: signup.isNovice,
      avec_enfant: signup.withChild,
    })
    .select()
    .single<SignupRow>()
  if (error) throw error
  return toSignup(data)
}

export async function deleteSignup(id: string): Promise<void> {
  const { error } = await supabase.from('signups').delete().eq('id', id)
  if (error) throw error
}
