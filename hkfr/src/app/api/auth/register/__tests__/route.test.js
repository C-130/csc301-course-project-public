import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '../route'
import { mockNextRequest, resetAllMocks } from '../../../../../test/utils'

// Mock the database
const mockFindOne = vi.fn()
const mockInsertOne = vi.fn()
vi.mock('@/utils/db', () => ({
  database: {
    collection: vi.fn(() => ({
      findOne: mockFindOne,
      insertOne: mockInsertOne
    }))
  }
}))

// Mock auth utilities
vi.mock('@/utils/auth', () => ({
  hashPassword: vi.fn((password) => `hashed_${password}`)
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

// Mock console.log and console.error to avoid noise in tests
vi.spyOn(console, 'log').mockImplementation(() => {})
vi.spyOn(console, 'error').mockImplementation(() => {})

describe('/api/auth/register', () => {
  beforeEach(() => {
    resetAllMocks()
    mockFindOne.mockClear()
    mockInsertOne.mockClear()
  })

  describe('POST', () => {
    it('should register a new user successfully', async () => {
      mockFindOne.mockResolvedValueOnce(null) // Email doesn't exist
      mockInsertOne.mockResolvedValueOnce({ insertedId: 'new-user-id' })
      
      const request = mockNextRequest({
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe'
      })

      const response = await POST(request)
      
      expect(mockFindOne).toHaveBeenCalledWith({ email: 'newuser@example.com' })
      expect(mockInsertOne).toHaveBeenCalledWith({
        email: 'newuser@example.com',
        password: 'hashed_password123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'USER',
        profilePicture: '',
        phone: ''
      })
      expect(response.status).toBe(201)
    })

    it('should register with custom role', async () => {
      mockFindOne.mockResolvedValueOnce(null)
      mockInsertOne.mockResolvedValueOnce({ insertedId: 'new-admin-id' })
      
      const request = mockNextRequest({
        email: 'admin@example.com',
        password: 'password123',
        firstName: 'Admin',
        lastName: 'User',
        role: 'ADMIN'
      })

      const response = await POST(request)
      
      expect(mockInsertOne).toHaveBeenCalledWith(
        expect.objectContaining({
          role: 'ADMIN'
        })
      )
      expect(response.status).toBe(201)
    })

    it('should return 400 for missing email', async () => {
      const request = mockNextRequest({
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe'
      })

      const response = await POST(request)
      
      expect(response.status).toBe(400)
      const data = await response.json()
      expect(data.error).toBe('email, password, firstName, and lastName are required')
    })

    it('should return 400 for missing password', async () => {
      const request = mockNextRequest({
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe'
      })

      const response = await POST(request)
      
      expect(response.status).toBe(400)
      const data = await response.json()
      expect(data.error).toBe('email, password, firstName, and lastName are required')
    })

    it('should return 400 for missing firstName', async () => {
      const request = mockNextRequest({
        email: 'test@example.com',
        password: 'password123',
        lastName: 'Doe'
      })

      const response = await POST(request)
      
      expect(response.status).toBe(400)
      const data = await response.json()
      expect(data.error).toBe('email, password, firstName, and lastName are required')
    })

    it('should return 400 for missing lastName', async () => {
      const request = mockNextRequest({
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John'
      })

      const response = await POST(request)
      
      expect(response.status).toBe(400)
      const data = await response.json()
      expect(data.error).toBe('email, password, firstName, and lastName are required')
    })

    it('should return 409 for existing email', async () => {
      mockFindOne.mockResolvedValueOnce({ email: 'existing@example.com' })
      
      const request = mockNextRequest({
        email: 'existing@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe'
      })

      const response = await POST(request)
      
      expect(response.status).toBe(409)
      const data = await response.json()
      expect(data.error).toBe('Email already exists')
      expect(mockInsertOne).not.toHaveBeenCalled()
    })

    it('should return 500 on database error during email check', async () => {
      mockFindOne.mockRejectedValueOnce(new Error('Database error'))
      
      const request = mockNextRequest({
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe'
      })

      const response = await POST(request)
      
      expect(response.status).toBe(500)
      const data = await response.json()
      expect(data.error).toBe('Internal Server Error')
    })

    it('should return 500 on database error during user creation', async () => {
      mockFindOne.mockResolvedValueOnce(null)
      mockInsertOne.mockRejectedValueOnce(new Error('Insert error'))
      
      const request = mockNextRequest({
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe'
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

    it('should hash the password before storing', async () => {
      const { hashPassword } = await import('@/utils/auth')
      mockFindOne.mockResolvedValueOnce(null)
      mockInsertOne.mockResolvedValueOnce({ insertedId: 'new-user-id' })
      
      const request = mockNextRequest({
        email: 'test@example.com',
        password: 'mypassword',
        firstName: 'John',
        lastName: 'Doe'
      })

      await POST(request)
      
      expect(hashPassword).toHaveBeenCalledWith('mypassword')
      expect(mockInsertOne).toHaveBeenCalledWith(
        expect.objectContaining({
          password: 'hashed_mypassword'
        })
      )
    })
  })
})