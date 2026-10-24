import { rowToRegistrationForm } from '../feeds'

describe('rowToRegistrationForm', () => {
  const row = {
    id: 'join',
    title: 'Join DAG',
    intro: 'Tell us about you.',
    status: 'open',
    form_fields: [
      { key: 'reg_no', label: 'Registration number', kind: 'text', required: true, options: [], help: null },
      { key: 'year', label: 'Year', kind: 'select', required: false, options: ['1st year', '2nd year'], help: 'Pick one' },
    ],
  }

  it('maps a form and its fields', () => {
    expect(rowToRegistrationForm(row)).toEqual({
      id: 'join',
      title: 'Join DAG',
      intro: 'Tell us about you.',
      status: 'open',
      fields: [
        { key: 'reg_no', label: 'Registration number', kind: 'text', required: true, options: [], help: undefined },
        { key: 'year', label: 'Year', kind: 'select', required: false, options: ['1st year', '2nd year'], help: 'Pick one' },
      ],
    })
  })

  it('treats anything other than open as closed', () => {
    expect(rowToRegistrationForm({ ...row, status: 'paused' })?.status).toBe('closed')
  })

  it('drops fields it cannot render instead of showing them broken', () => {
    const form = rowToRegistrationForm({
      ...row,
      form_fields: [
        { key: 'a', label: 'Unknown kind', kind: 'slider', required: true, options: [] },
        { key: 'b', label: 'Select with no choices', kind: 'select', required: true, options: [] },
        { key: 'c', label: 'Fine', kind: 'text', required: true, options: [] },
      ],
    })

    expect(form?.fields.map(f => f.key)).toEqual(['c'])
  })

  it('discards options on fields that do not use them', () => {
    const form = rowToRegistrationForm({
      ...row,
      form_fields: [{ key: 'a', label: 'A', kind: 'text', required: true, options: ['stray'] }],
    })

    expect(form?.fields[0].options).toEqual([])
  })

  it('returns null for a row with no id or title', () => {
    expect(rowToRegistrationForm({ ...row, id: '' })).toBeNull()
    expect(rowToRegistrationForm({ ...row, title: '' })).toBeNull()
  })

  it('copes with a form that has no fields', () => {
    expect(rowToRegistrationForm({ ...row, form_fields: null })?.fields).toEqual([])
  })
})
