import { ref } from 'vue'
import * as repo from '@/api/shiftsRepo'
import type { NewSignup } from '@/api/shiftsRepo'
import type { Shift, Signup } from '@/domain/types'

// Module-level state: every caller of useShifts() shares the same data.
const extraShifts = ref<Omit<Shift, 'auto'>[]>([])
const signups = ref<Record<string, Signup[]>>({})
const loading = ref(false)
const error = ref<string | null>(null)

async function load() {
  loading.value = true
  error.value = null
  try {
    ;[extraShifts.value, signups.value] = await Promise.all([
      repo.listExtraShifts(),
      repo.listSignups(),
    ])
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  } finally {
    loading.value = false
  }
}

// Mutations let errors propagate: the calling component decides how to tell the user.
async function addShift(date: string, label: string, blocked: boolean) {
  extraShifts.value.push(await repo.addExtraShift(date, label, blocked))
}

async function addSignup(shiftId: string, signup: NewSignup) {
  const created = await repo.addSignup(shiftId, signup)
  ;(signups.value[shiftId] ??= []).push(created)
}

async function removeSignup(shiftId: string, signupId: string) {
  await repo.deleteSignup(signupId)
  signups.value[shiftId] = (signups.value[shiftId] ?? []).filter((s) => s.id !== signupId)
}

export function useShifts() {
  return { extraShifts, signups, loading, error, load, addShift, addSignup, removeSignup }
}
