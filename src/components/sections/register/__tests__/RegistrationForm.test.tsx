import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { RegistrationForm } from '../RegistrationForm'
import { submitRegistration } from '@/lib/register'
import type { RegistrationFormDef } from '@/types/registration'

jest.mock('@/lib/register', () => ({ submitRegistration: jest.fn() }))

const submit = submitRegistration as jest.Mock

const form: RegistrationFormDef = {
  id: 'bgmi-s2',
  title: 'BGMI Squad Registration',
  intro: '',
  status: 'open',
  fields: [
    { key: 'player_id', label: 'Player ID', kind: 'text', required: true, options: [] },
    { key: 'role', label: 'Role', kind: 'select', required: false, options: ['IGL', 'Fragger'] },
    { key: 'rules', label: 'I accept the rules', kind: 'checkbox', required: true, options: [] },
  ],
}

function fill(name = 'Asha', email = 'asha@example.com') {
  fireEvent.change(screen.getByLabelText(/^Name/), { target: { value: name } })
  fireEvent.change(screen.getByLabelText(/^Email/), { target: { value: email } })
}

describe('RegistrationForm', () => {
  beforeEach(() => submit.mockReset())

  it('renders name, email and every field the form defines', () => {
    render(<RegistrationForm form={form} />)

    expect(screen.getByLabelText(/^Name/)).toBeInTheDocument()
    expect(screen.getByLabelText(/^Email/)).toBeInTheDocument()
    expect(screen.getByLabelText(/^Player ID/)).toBeInTheDocument()
    expect(screen.getByLabelText(/^Role/)).toBeInTheDocument()
    expect(screen.getByLabelText(/I accept the rules/)).toBeInTheDocument()
  })

  it('shows what is missing and sends nothing', () => {
    render(<RegistrationForm form={form} />)

    fireEvent.click(screen.getByRole('button', { name: /register/i }))

    expect(screen.getByText('Enter your name.')).toBeInTheDocument()
    expect(screen.getByText('Enter your email.')).toBeInTheDocument()
    expect(screen.getAllByText('This is required.')).toHaveLength(1)
    expect(screen.getByText('Tick this to continue.')).toBeInTheDocument()
    expect(submit).not.toHaveBeenCalled()
  })

  it('submits the answers and confirms', async () => {
    submit.mockResolvedValue('ok')
    render(<RegistrationForm form={form} />)

    fill()
    fireEvent.change(screen.getByLabelText(/^Player ID/), { target: { value: 'P-1234' } })
    fireEvent.click(screen.getByLabelText(/I accept the rules/))
    fireEvent.click(screen.getByRole('button', { name: /register/i }))

    await waitFor(() => expect(screen.getByText(/YOU.RE IN/)).toBeInTheDocument())
    expect(submit).toHaveBeenCalledWith({
      formId: 'bgmi-s2',
      name: 'Asha',
      email: 'asha@example.com',
      answers: { player_id: 'P-1234', rules: true },
    })
  })

  it.each([
    ['already-registered', /already registered/i],
    ['full', /full/i],
    ['closed', /closed/i],
    ['error', /could not reach/i],
  ])('tells the person when the result is %s', async (result, message) => {
    submit.mockResolvedValue(result)
    render(<RegistrationForm form={form} />)

    fill()
    fireEvent.change(screen.getByLabelText(/^Player ID/), { target: { value: 'P-1234' } })
    fireEvent.click(screen.getByLabelText(/I accept the rules/))
    fireEvent.click(screen.getByRole('button', { name: /register/i }))

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(message))
    expect(screen.queryByText(/YOU.RE IN/)).not.toBeInTheDocument()
  })

  it('does not send a registration when the hidden trap field is filled', () => {
    render(<RegistrationForm form={form} />)

    fill()
    fireEvent.change(screen.getByLabelText(/^Player ID/), { target: { value: 'P-1234' } })
    fireEvent.click(screen.getByLabelText(/I accept the rules/))
    fireEvent.change(screen.getByLabelText(/Leave this empty/), { target: { value: 'spam' } })
    fireEvent.click(screen.getByRole('button', { name: /register/i }))

    expect(submit).not.toHaveBeenCalled()
  })
})
