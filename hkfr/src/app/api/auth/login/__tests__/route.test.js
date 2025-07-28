import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '../route'
import { mockUser, mockNextRequest, resetAllMocks } from '../../../../../test/utils'

// Mock the database
const mockFindOne = vi.fn()
vi.mock('@/utils/db', () => ({
  database: {
    collection: vi.fn(() => ({
      findOne: mockFindOne
    }))
  }
}))

// Mock auth utilities
vi.mock('@/utils/auth', () => ({
  isProd: false, // Set to false for testing environment
  generateToken: vi.fn((payload, isAccess) => 
    isAccess ? 'mock-access-token' : 'mock-refresh-token'
  ),
  comparePassword: vi.fn((password, hash) => password === 'correctpassword'),
  getTokenExpiry: vi.fn((isAccess) => isAccess ? 900 : 604800)
}))

// Mock NextResponse
const mockResponse = {
  json: vi.fn(),
  status: 200,
  headers: {
    set: vi.fn(),
    append: vi.fn()
  }
}

vi.mock('next/server', () => ({
  NextResponse: {
    json: vi.fn((data, options) => {
      mockResponse.status = options?.status || 200
      mockResponse.json = vi.fn().mockResolvedValue(data)
      return mockResponse
    })
  }
}))

describe('/api/auth/login', () => {
  beforeEach(() => {
    resetAllMocks()
    mockFindOne.mockClear()
  })

  describe('POST', () => {
    it('should login successfully with valid credentials', async () => {
      mockFindOne.mockResolvedValueOnce(mockUser)
      
      const request = mockNextRequest({
        email: 'test@example.com',
        password: 'correctpassword',
        isVisitor: false
      })

      const response = await POST(request)
      
      expect(mockFindOne).toHaveBeenCalledWith({ email: 'test@example.com' })
      expect(response.status).toBe(200)
    })

    it('should handle visitor login (clear cookies)', async () => {
      const request = mockNextRequest({
        email: 'test@example.com',
        password: 'password',
        isVisitor: true
      })

      const response = await POST(request)
      
      expect(response.status).toBe(200)
      expect(mockFindOne).not.toHaveBeenCalled()
    })

    it('should handle visitor login with string "true"', async () => {
      const request = mockNextRequest({
        email: 'test@example.com',
        password: 'password',
        isVisitor: 'true'
      })

      const response = await POST(request)
      
      expect(response.status).toBe(200)
      expect(mockFindOne).not.toHaveBeenCalled()
    })

    it('should return 401 for non-existent user', async () => {
      mockFindOne.mockResolvedValueOnce(null)
      
      const request = mockNextRequest({
        email: 'nonexistent@example.com',
        password: 'password',
        isVisitor: false
      })

      const response = await POST(request)
      
      expect(response.status).toBe(401)
      const data = await response.json()
      expect(data.error).toBe('User with this email does not exist')
    })

    it('should return 401 for invalid password', async () => {
      mockFindOne.mockResolvedValueOnce(mockUser)
      
      const request = mockNextRequest({
        email: 'test@example.com',
        password: 'wrongpassword',
        isVisitor: false
      })

      const response = await POST(request)
      
      expect(response.status).toBe(401)
      const data = await response.json()
      expect(data.error).toBe('Password is invalid')
    })

    it('should return 500 on database error', async () => {
      mockFindOne.mockRejectedValueOnce(new Error('Database error'))
      
      const request = mockNextRequest({
        email: 'test@example.com',
        password: 'password',
        isVisitor: false
      })

      const response = await POST(request)
      
      expect(response.status).toBe(500)
      const data = await response.json()
      expect(data.error).toBe('Internal Server Error')
    })

    it('should return 500 on JSON parsing error', async () => {
      const request = {
        json: vi.fn().mockRejectedValueOnce(new Error('Invalid JSON'))
      }

      const response = await POST(request)
      
      expect(response.status).toBe(500)
      const data = await response.json()
      expect(data.error).toBe('Internal Server Error')
    })

    it('should generate tokens with correct payload', async () => {
      const { generateToken } = await import('@/utils/auth')
      mockFindOne.mockResolvedValueOnce(mockUser)
      
      const request = mockNextRequest({
        email: 'test@example.com',
        password: 'correctpassword',
        isVisitor: false
      })

      await POST(request)
      
      expect(generateToken).toHaveBeenCalledWith(
        expect.objectContaining({
          id: mockUser._id,
          email: mockUser.email,
          role: mockUser.role,
          expiresAt: expect.any(Number)
        }),
        true
      )
      
      expect(generateToken).toHaveBeenCalledWith(
        expect.objectContaining({
          id: mockUser._id,
          email: mockUser.email,
          role: mockUser.role,
          expiresAt: expect.any(Number)
        }),
        false
      )
    })
  })
})