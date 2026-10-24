'use client'

import type { AnswerValue } from '@/types/registration'

/**
 * Client-side registration.
 *
 * Posts straight to PostgREST for the same reason vote.ts does: the browser needs one INSERT,
 * and supabase-js is far larger than the request it would build. The anon key is safe here — it
 * can insert into registrations and do nothing else. It cannot read a registration back, edit
 * one or list them, and the database validates every answer against the form's fields.
 */

export type RegisterResult =
  | 'ok'
  | 'already-registered'
  | 'closed'
  | 'full'
  | 'busy'
  | 'invalid'
  | 'error'

export interface RegisterInput {
  formId: string
  name: string
  email: string
  answers: Record<string, AnswerValue>
}

/** Postgres error codes the registration rules raise, mapped to something a person can act on. */
function resultForCode(code: string | undefined): RegisterResult {
  switch (code) {
    case '23505': return 'already-registered' // unique (form, email)
    case '42501': return 'closed'             // RLS: form or event is not open
    case 'DG001': return 'full'
    case 'DG002': return 'invalid'
    case 'DG003': return 'busy'
    default:      return 'error'
  }
}

export async function submitRegistration(input: RegisterInput): Promise<RegisterResult> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // Registration is unavailable rather than broken when the site runs without Supabase.
  if (!url || !key) return 'error'

  try {
    const res = await fetch(`${url}/rest/v1/registrations`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        // minimal: asking for the row back would need a select grant the anon key does not have.
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        form_id: input.formId,
        name: input.name.trim(),
        email: input.email.trim(),
        answers: input.answers,
      }),
    })

    if (res.ok) return 'ok'

    const body = await res.json().catch(() => null)
    return resultForCode(body?.code)
  } catch {
    return 'error'
  }
}
