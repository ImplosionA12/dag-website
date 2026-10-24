'use client'

import { FormEvent, useState } from 'react'
import { CTAButton } from '@/components/ui/CTAButton'
import { HudFrame } from '@/components/ui/HudFrame'
import { buildAnswers, FormErrors, validateRegistration } from '@/lib/formValidation'
import { RegisterResult, submitRegistration } from '@/lib/register'
import type { AnswerValue, FormField, RegistrationFormDef } from '@/types/registration'

interface RegistrationFormProps {
  form: RegistrationFormDef
}

/** What each failure tells the person. The database decides; this only words it. */
const FAILURE_MESSAGE: Record<Exclude<RegisterResult, 'ok'>, string> = {
  'already-registered': 'That email is already registered for this. Nothing more to do.',
  closed: 'Registration has just closed.',
  full: 'This one is full. No more places left.',
  busy: 'A lot of people are registering right now. Wait a few seconds and try again.',
  invalid: 'Something in the form was not accepted. Check your answers and try again.',
  error: 'We could not reach the arena. Check your connection and try again.',
}

/**
 * A registration form built from the database: name and email, then whatever fields the
 * maintainers defined for this event. Nothing here is specific to one event.
 */
export function RegistrationForm({ form }: RegistrationFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [values, setValues] = useState<Record<string, AnswerValue>>({})
  const [errors, setErrors] = useState<FormErrors>({})
  const [sending, setSending] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  // Filled by bots, never by people: the field is invisible and unreachable by keyboard.
  const [trap, setTrap] = useState('')

  const setValue = (key: string, value: AnswerValue) => {
    setValues(prev => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: '' }))
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (sending) return

    // A bot filled the trap. Say it worked and send nothing, so it learns nothing.
    if (trap) {
      setDone(true)
      return
    }

    const found = validateRegistration(form, name, email, values)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      setFailure(null)
      // Move to the first problem so a keyboard or screen-reader user lands on it.
      const first = ['name', 'email', ...form.fields.map(f => f.key)].find(k => found[k])
      if (first) document.getElementById(`reg-${form.id}-${first}`)?.focus()
      return
    }

    setSending(true)
    setFailure(null)
    const result = await submitRegistration({
      formId: form.id,
      name,
      email,
      answers: buildAnswers(form, values),
    })
    setSending(false)

    if (result === 'ok') setDone(true)
    else setFailure(FAILURE_MESSAGE[result])
  }

  if (done) {
    return (
      <div role="status">
        <HudFrame className="p-8 md:p-10" tl="CONFIRMED">
          <div className="pt-4">
            <p className="type-hud mb-3" style={{ color: 'var(--zone-accent)', letterSpacing: '0.2em' }}>
              REGISTERED // YOU&apos;RE IN
            </p>
            <p className="type-body" style={{ color: 'var(--text-mid)', maxWidth: 460 }}>
              Your details are with the committee. Keep an eye on{' '}
              <span style={{ color: 'var(--text-hi)' }}>{email.trim() || 'your email'}</span> and the
              club&apos;s channels for what happens next.
            </p>
          </div>
        </HudFrame>
      </div>
    )
  }

  const idFor = (key: string) => `reg-${form.id}-${key}`

  return (
    <form onSubmit={onSubmit} noValidate aria-label={form.title}>
      <div className="grid md:grid-cols-2 gap-x-6 gap-y-6">
        <Field id={idFor('name')} label="Name" required error={errors.name}>
          <input
            id={idFor('name')}
            className="field-input"
            type="text"
            autoComplete="name"
            maxLength={100}
            value={name}
            onChange={e => {
              setName(e.target.value)
              if (errors.name) setErrors(prev => ({ ...prev, name: '' }))
            }}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${idFor('name')}-error` : undefined}
          />
        </Field>

        <Field id={idFor('email')} label="Email" required error={errors.email}>
          <input
            id={idFor('email')}
            className="field-input"
            type="email"
            autoComplete="email"
            maxLength={254}
            value={email}
            onChange={e => {
              setEmail(e.target.value)
              if (errors.email) setErrors(prev => ({ ...prev, email: '' }))
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${idFor('email')}-error` : undefined}
          />
        </Field>

        {form.fields.map(field => (
          <Field
            key={field.key}
            id={idFor(field.key)}
            label={field.label}
            required={field.required}
            help={field.help}
            error={errors[field.key]}
            wide={field.kind === 'textarea' || field.kind === 'checkbox'}
          >
            <FieldControl
              id={idFor(field.key)}
              field={field}
              value={values[field.key]}
              invalid={Boolean(errors[field.key])}
              onChange={v => setValue(field.key, v)}
            />
          </Field>
        ))}
      </div>

      <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
        <label>
          Leave this empty
          <input type="text" tabIndex={-1} autoComplete="off" value={trap} onChange={e => setTrap(e.target.value)} />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-5 mt-9">
        <CTAButton type="submit" disabled={sending}>
          {sending ? 'SENDING' : 'REGISTER'}
        </CTAButton>
        <p
          role="alert"
          className="type-body"
          style={{ color: 'var(--alert)', fontSize: '0.88rem', maxWidth: 420 }}
        >
          {failure}
        </p>
      </div>
    </form>
  )
}

interface FieldProps {
  id: string
  label: string
  required?: boolean
  help?: string
  error?: string
  /** Spans both columns. */
  wide?: boolean
  children: React.ReactNode
}

function Field({ id, label, required, help, error, wide, children }: FieldProps) {
  return (
    <div className={wide ? 'md:col-span-2' : undefined}>
      <label htmlFor={id} className="type-label block mb-2" style={{ color: 'var(--text-mid)' }}>
        {label}
        {required && (
          <span aria-hidden="true" style={{ color: 'var(--zone-accent)' }}>
            {' '}
            *
          </span>
        )}
      </label>
      {children}
      {help && !error && (
        <p className="type-body mt-2" style={{ color: 'var(--text-lo)', fontSize: '0.8rem' }}>
          {help}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          className="type-body mt-2"
          style={{ color: 'var(--alert)', fontSize: '0.8rem' }}
        >
          {error}
        </p>
      )}
    </div>
  )
}

interface FieldControlProps {
  id: string
  field: FormField
  value: AnswerValue | undefined
  invalid: boolean
  onChange: (value: AnswerValue) => void
}

function FieldControl({ id, field, value, invalid, onChange }: FieldControlProps) {
  const common = {
    id,
    className: 'field-input',
    'aria-invalid': invalid,
    'aria-describedby': invalid ? `${id}-error` : undefined,
  }
  const text = typeof value === 'string' ? value : ''

  switch (field.kind) {
    case 'textarea':
      return <textarea {...common} rows={4} maxLength={1000} value={text} onChange={e => onChange(e.target.value)} />

    case 'select':
      return (
        <select {...common} value={text} onChange={e => onChange(e.target.value)}>
          <option value="">Select…</option>
          {field.options.map(option => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      )

    case 'checkbox':
      return (
        <input
          id={id}
          type="checkbox"
          checked={value === true}
          onChange={e => onChange(e.target.checked)}
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-error` : undefined}
          style={{ width: 20, height: 20, accentColor: 'var(--zone-accent)' }}
        />
      )

    default: {
      const inputType = { text: 'text', number: 'text', tel: 'tel', email: 'email' }[field.kind]
      return (
        <input
          {...common}
          type={inputType}
          // A number field is a text box with a numeric keypad: type="number" lets the mouse
          // wheel change the value and accepts "e", neither of which suits a registration.
          inputMode={field.kind === 'number' ? 'decimal' : undefined}
          maxLength={200}
          value={text}
          onChange={e => onChange(e.target.value)}
        />
      )
    }
  }
}
