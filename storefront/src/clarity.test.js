// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach } from 'vitest'

const mockClarity = {
  init: vi.fn(),
  identify: vi.fn(),
  setTag: vi.fn(),
  event: vi.fn(),
  consent: vi.fn(),
  consentV2: vi.fn(),
  upgrade: vi.fn(),
}

vi.mock('@microsoft/clarity', () => ({ default: mockClarity }))

describe('clarity loader', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.resetModules()
  })

  it('initializes Clarity once with a project ID and skips when empty', async () => {
    const { loadClarity } = await import('./clarity.js')

    loadClarity('')
    await Promise.resolve()
    expect(mockClarity.init).not.toHaveBeenCalled()

    loadClarity('test-project-id')
    await new Promise((r) => setTimeout(r, 0))
    expect(mockClarity.init).toHaveBeenCalledTimes(1)
    expect(mockClarity.init).toHaveBeenCalledWith('test-project-id')
  })
})
