import type { AnswerValue, RegistrationFormDef } from '@/types/registration'

/**
 * Client-side checks for a registration form. These exist to tell a person what is wrong
 * before they submit; the database applies the same rules again (validate_registration in
 * supabase/schema.sql) and is the one that actually enforces them.
 */

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const PHONE = /^[+]?[0-9 ()-]{7,20}$/
const NUMBER = /^-?[0-9]{1,12}(\.[0-9]{1,6})?$/

/** Field key → message. Empty means the form is good to send. */
export type FormErrors = Record<string, string>

export function validateRegistration(
  form: RegistrationFormDef,
  name: string,
  email: string,
  values: Record<string, AnswerValue>
): FormErrors {
  const errors: FormErrors = {}

  if (!name.trim()) errors.name = 'Enter your name.'
  else if (name.trim().length > 100) errors.name = 'That name is too long.'

  if (!email.trim()) errors.email = 'Enter your email.'
  else if (!EMAIL.test(email.trim()) || email.trim().length > 254) errors.email = 'Enter a valid email.'

  for (const field of form.fields) {
    const raw = values[field.key]

    if (field.kind === 'checkbox') {
      if (field.required && raw !== true) errors[field.key] = 'Tick this to continue.'
      continue
    }

    const value = typeof raw === 'string' ? raw.trim() : ''
    if (!value) {
      if (field.required) errors[field.key] = 'This is required.'
      continue
    }

    if (value.length > (field.kind === 'textarea' ? 1000 : 200)) errors[field.key] = 'That is too long.'
    else if (field.kind === 'email' && !EMAIL.test(value)) errors[field.key] = 'Enter a valid email.'
    else if (field.kind === 'tel' && !PHONE.test(value)) errors[field.key] = 'Enter a valid phone number.'
    else if (field.kind === 'number' && !NUMBER.test(value)) errors[field.key] = 'Enter a number.'
    else if (field.kind === 'select' && !field.options.includes(value)) errors[field.key] = 'Pick one of the options.'
  }

  return errors
}

/**
 * The answers to send: trimmed, with blank optional fields left out entirely. Checkboxes
 * always send their boolean so "unticked" is recorded as false, not as missing.
 */
export function buildAnswers(
  form: RegistrationFormDef,
  values: Record<string, AnswerValue>
): Record<string, AnswerValue> {
  const answers: Record<string, AnswerValue> = {}

  for (const field of form.fields) {
    const raw = values[field.key]
    if (field.kind === 'checkbox') {
      answers[field.key] = raw === true
    } else if (typeof raw === 'string' && raw.trim()) {
      answers[field.key] = raw.trim()
    }
  }

  return answers
}
