import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import Home from '../page.jsx'
import { mockFetchResponse, resetAllMocks } from '../../test/utils'

// Mock the router
const mockPush = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush
  })
}))

describe('Home Page', () => {
  beforeEach(() => {
    resetAllMocks()
    mockPush.mockClear()
  })

  it('renders the main heading', () => {
    render(<Home />)
    expect(screen.getByText('Your one stop shop for')).toBeInTheDocument()
    expect(screen.getByText('all your financial reports')).toBeInTheDocument()
  })

  it('renders the navigation menu', () => {
    render(<Home />)
    expect(screen.getByText('Collab Hong Kong Limited')).toBeInTheDocument()
    expect(screen.getByText('Home')).toBeInTheDocument()
    expect(screen.getByText('Features')).toBeInTheDocument()
    expect(screen.getByText('Pricing')).toBeInTheDocument()
    expect(screen.getByText('About Us')).toBeInTheDocument()
  })

  it('renders the Start Now button in header', () => {
    render(<Home />)
    const startButtons = screen.getAllByText(/Start/)
    expect(startButtons.length).toBeGreaterThan(0)
    expect(screen.getByText('Start Now →')).toBeInTheDocument()
  })

  it('renders feature sections', () => {
    render(<Home />)
    expect(screen.getByText('AI-Powered')).toBeInTheDocument()
    expect(screen.getByText('Regulatory Compliance')).toBeInTheDocument()
    expect(screen.getByText('Real-time Collaboration')).toBeInTheDocument()
  })

  it('renders images with correct alt text', () => {
    render(<Home />)
    expect(screen.getByAltText('Financial report illustration')).toBeInTheDocument()
    expect(screen.getByAltText('AI-Powered Icon')).toBeInTheDocument()
    expect(screen.getByAltText('Regulatory Compliance Icon')).toBeInTheDocument()
    expect(screen.getByAltText('Collaboration Icon')).toBeInTheDocument()
  })

  describe('Start button functionality', () => {
    it('redirects to dashboard when user is logged in', async () => {
      global.fetch.mockResolvedValueOnce(mockFetchResponse({ success: true }))
      
      render(<Home />)
      const startButton = screen.getByText('Start Now →')
      
      fireEvent.click(startButton)
      
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith('/api/auth/verify', {
          credentials: 'include'
        })
        expect(mockPush).toHaveBeenCalledWith('/ui/dashboard')
      })
    })

    it('redirects to register when user is not logged in', async () => {
      global.fetch.mockResolvedValueOnce(mockFetchResponse({ error: 'Unauthorized' }, 401, false))
      
      render(<Home />)
      const startButton = screen.getByText('Start Now →')
      
      fireEvent.click(startButton)
      
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith('/api/auth/verify', {
          credentials: 'include'
        })
        expect(mockPush).toHaveBeenCalledWith('/ui/register')
      })
    })

    it('redirects to register on fetch error', async () => {
      global.fetch.mockRejectedValueOnce(new Error('Network error'))
      
      render(<Home />)
      const startButton = screen.getByText('Start Now →')
      
      fireEvent.click(startButton)
      
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/ui/register')
      })
    })

    it('shows loading state during request', async () => {
      // Create a promise that we can control
      let resolvePromise
      const promise = new Promise(resolve => {
        resolvePromise = resolve
      })
      global.fetch.mockReturnValueOnce(promise)
      
      render(<Home />)
      const startButton = screen.getByText('Start Now →')
      
      fireEvent.click(startButton)
      
      // Check loading state
      expect(screen.getByText('Checking…')).toBeInTheDocument()
      expect(startButton).toBeDisabled()
      
      // Resolve the promise
      resolvePromise(mockFetchResponse({ success: true }))
      
      await waitFor(() => {
        expect(screen.getByText('Start Now →')).toBeInTheDocument()
        expect(startButton).not.toBeDisabled()
      })
    })

    it('works with the hero section Start button', async () => {
      global.fetch.mockResolvedValueOnce(mockFetchResponse({ success: true }))
      
      render(<Home />)
      const heroStartButton = screen.getByText('Start')
      
      fireEvent.click(heroStartButton)
      
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith('/api/auth/verify', {
          credentials: 'include'
        })
        expect(mockPush).toHaveBeenCalledWith('/ui/dashboard')
      })
    })
  })

  it('has proper section structure', () => {
    render(<Home />)
    
    // Check for main sections
    expect(screen.getByRole('banner')).toBeInTheDocument() // header
    expect(screen.getByText(/A comprehensive platform/)).toBeInTheDocument() // features section
  })

  it('renders carousel dots', () => {
    const { container } = render(<Home />)
    const dots = container.querySelectorAll('span[style*="background-color"]')
    expect(dots.length).toBeGreaterThan(0)
  })
})