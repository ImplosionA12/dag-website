import { buildAnswers, validateRegistration } from '../formValidation'
import type { RegistrationFormDef } from '@/types/registration'

const form: RegistrationFormDef = {
  id: 'join',
  title: 'Join DAG',
  intro: '',
  status: 'open',
  fields: [
    { key: 'reg_no', label: 'Registration number', kind: 'text', required: true, options: [] },
    { key: 'phone', label: 'Phone', kind: 'tel', required: true, options: [] },
    { key: 'year', label: 'Year', kind: 'select', required: true, options: ['1st year', '2nd year'] },
    { key: 'team_size', label: 'Team size', kind: 'number', required: false, options: [] },
    { key: 'notes', label: 'Notes', kind: 'textarea', required: false, options: [] },
    { key: 'rules', label: 'I accept the rules', kind: 'checkbox', required: true, options: [] },
  ],
}

const good = { reg_no: '24BCE0001', phone: '+91 98765 43210', year: '1st year', rules: true }

describe('validateRegistration', () => {
  it('accepts a complete registration', () => {
    expect(validateRegistration(form, 'Asha', 'asha@example.com', good)).toEqual({})
  })

  it('requires a name and an email', () => {
    const errors = validateRegistration(form, '  ', '', good)

    expect(errors.name).toBeTruthy()
    expect(errors.email).toBeTruthy()
  })

  it('rejects a malformed email', () => {
    expect(validateRegistration(form, 'Asha', 'not-an-email', good).email).toBeTruthy()
  })

  it('requires the form’s required fields and ignores the optional ones', () => {
    const errors = validateRegistration(form, 'Asha', 'asha@example.com', { rules: true })

    expect(Object.keys(errors).sort()).toEqual(['phone', 'reg_no', 'year'])
  })

  it('requires a required checkbox to be ticked', () => {
    const errors = validateRegistration(form, 'Asha', 'asha@example.com', { ...good, rules: false })

    expect(errors.rules).toBeTruthy()
  })

  it('checks the format of typed fields', () => {
    const errors = validateRegistration(form, 'Asha', 'asha@example.com', {
      ...good,
      phone: 'call me',
      team_size: 'four',
    })

    expect(errors.phone).toBeTruthy()
    expect(errors.team_size).toBeTruthy()
  })

  it('rejects a select value that is not one of the options', () => {
    const errors = validateRegistration(form, 'Asha', 'asha@example.com', { ...good, year: '9th year' })

    expect(errors.year).toBeTruthy()
  })
})

describe('buildAnswers', () => {
  it('trims answers, drops blank optional fields and always records checkboxes', () => {
    const answers = buildAnswers(form, {
      ...good,
      reg_no: '  24BCE0001  ',
      team_size: '   ',
      rules: false,
    })

    expect(answers).toEqual({
      reg_no: '24BCE0001',
      phone: '+91 98765 43210',
      year: '1st year',
      rules: false,
    })
  })
})
