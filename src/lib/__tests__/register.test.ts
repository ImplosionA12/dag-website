import { submitRegistration } from '../register'

describe('submitRegistration', () => {
  const originalFetch = global.fetch
  const input = {
    formId: 'join',
    name: '  Asha  ',
    email: ' asha@example.com ',
    answers: { reg_no: '24BCE0001' },
  }

  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co'
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key'
  })

  afterEach(() => {
    global.fetch = originalFetch
    jest.restoreAllMocks()
  })

  function respond(status: number, body?: unknown) {
    global.fetch = jest.fn().mockResolvedValue({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    }) as unknown as typeof fetch
  }

  it('posts the registration with trimmed name and email, and asks for nothing back', async () => {
    respond(201)

    await expect(submitRegistration(input)).resolves.toBe('ok')

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0]
    expect(url).toBe('https://example.supabase.co/rest/v1/registrations')
    expect(init.headers.Prefer).toBe('return=minimal')
    expect(JSON.parse(init.body)).toEqual({
      form_id: 'join',
      name: 'Asha',
      email: 'asha@example.com',
      answers: { reg_no: '24BCE0001' },
    })
  })

  it.each([
    ['23505', 'already-registered'],
    ['42501', 'closed'],
    ['DG001', 'full'],
    ['DG002', 'invalid'],
    ['DG003', 'busy'],
    ['XX000', 'error'],
  ])('maps database error %s to %s', async (code, expected) => {
    respond(400, { code })

    await expect(submitRegistration(input)).resolves.toBe(expected)
  })

  it('reports an error when the response has no readable body', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 502,
      json: async () => {
        throw new Error('not json')
      },
    }) as unknown as typeof fetch

    await expect(submitRegistration(input)).resolves.toBe('error')
  })

  it('reports an error when the network fails', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch

    await expect(submitRegistration(input)).resolves.toBe('error')
  })

  it('reports an error without calling out when Supabase is not configured', async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL
    global.fetch = jest.fn() as unknown as typeof fetch

    await expect(submitRegistration(input)).resolves.toBe('error')
    expect(global.fetch).not.toHaveBeenCalled()
  })
})
