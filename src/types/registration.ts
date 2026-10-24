/**
 * Registration forms are data, not code: each event (and the club's own join form) has its own
 * fields, defined by maintainers in the registration_forms / form_fields tables.
 */

export type FieldKind = 'text' | 'textarea' | 'number' | 'tel' | 'email' | 'select' | 'checkbox'

export interface FormField {
  /** Machine name; the key this answer is stored under. */
  key: string
  label: string
  kind: FieldKind
  required: boolean
  /** Choices for kind 'select'; empty for every other kind. */
  options: string[]
  help?: string
}

export interface RegistrationFormDef {
  id: string
  title: string
  intro: string
  status: 'open' | 'closed'
  fields: FormField[]
}

/** A checkbox answers true/false; every other field answers with a string. */
export type AnswerValue = string | boolean
