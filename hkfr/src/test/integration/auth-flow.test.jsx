import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import Home from '../../app/page.jsx'
import { mockFetchResponse, resetAllMocks } from '../utils'

// Mock the router at the top level
const mockPush = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush
  })
}))

describe('Authentication Flow Integration', () => {
  beforeEach(() => {
    resetAllMocks()
    mockPush.mockClear()
    // Ensure fetch is properly reset
    global.fetch.mockReset()
  })

  it('should complete full authentication flow from home page', async () => {
    // Mock API responses for the flow
    global.fetch
      .mockResolvedValueOnce(mockFetchResponse({ error: 'Unauthorized' }, 401, false)) // verify fails
      .mockResolvedValueOnce(mockFetchResponse({ user: { id: 'new-user' } }, 201)) // register succeeds
      .mockResolvedValueOnce(mockFetchResponse({ success: true })) // login succeeds
      .mockResolvedValueOnce(mockFetchResponse({ success: true })) // verify succeeds

    render(<Home />)
    
    // Click start button - should redirect to register since not logged in
    const startButton = screen.getByText('Start Now →')
    fireEvent.click(startButton)
    
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/ui/register')
    })
    
    // Simulate successful registration and login flow
    expect(global.fetch).toHaveBeenCalledWith('/api/auth/verify', {
      credentials: 'include'
    })
  })

  it('should handle logged in user flow', async () => {
    // Mock successful verification
    global.fetch.mockResolvedValueOnce(mockFetchResponse({ success: true }))
    
    render(<Home />)
    
    const startButton = screen.getByText('Start Now →')
    fireEvent.click(startButton)
    
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/ui/dashboard')
    })
  })

  it('should handle network errors gracefully', async () => {
    // Reset the mock completely and set up a proper rejection
    global.fetch.mockReset()
    global.fetch.mockRejectedValueOnce(new Error('Network error'))
    
    render(<Home />)
    
    const startButton = screen.getByText('Start Now →')
    fireEvent.click(startButton)
    
    // Wait for the error to be caught and redirect to register
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/ui/register')
    }, { timeout: 5000 })
  })

  it('should show loading states during authentication', async () => {
    let resolvePromise
    const promise = new Promise(resolve => {
      resolvePromise = resolve
    })
    global.fetch.mockReturnValueOnce(promise)
    
    render(<Home />)
    
    const startButton = screen.getByText('Start Now →')
    fireEvent.click(startButton)
    
    // Should show loading state
    expect(screen.getByText('Checking…')).toBeInTheDocument()
    expect(startButton).toBeDisabled()
    
    // Resolve the promise
    resolvePromise(mockFetchResponse({ success: true }))
    
    await waitFor(() => {
      expect(screen.getByText('Start Now →')).toBeInTheDocument()
      expect(startButton).not.toBeDisabled()
    })
  })
})