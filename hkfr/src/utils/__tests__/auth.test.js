import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  hashPassword,
  comparePassword,
  generateToken,
  getTokenExpiry,
  verifyToken,
  fetchWithAuth
} from '../auth'
import { mockFetchResponse, resetAllMocks } from '../../test/utils'

// Mock bcryptjs
vi.mock('bcryptjs', () => ({
  default: {
    hashSync: vi.fn((password, rounds) => `hashed_${password}_${rounds}`),
    compareSync: vi.fn((password, hash) => password === 'correctpassword')
  },
  hashSync: vi.fn((password, rounds) => `hashed_${password}_${rounds}`),
  compareSync: vi.fn((password, hash) => password === 'correctpassword')
}))

// Mock jsonwebtoken
vi.mock('jsonwebtoken', () => ({
  default: {
    sign: vi.fn((payload, secret, options) => `token_${secret}_${options.expiresIn}`),
    verify: vi.fn((token, secret) => {
      if (token === 'valid_token') {
        return {
          id: '123',
          email: 'test@example.com',
          exp: Math.floor(Date.now() / 1000) + 900
        }
      }
      if (token === 'expired_token') {
        return {
          id: '123',
          email: 'test@example.com',
          exp: Math.floor(Date.now() / 1000) - 900
        }
      }
      throw new Error('Invalid token')
    })
  },
  sign: vi.fn((payload, secret, options) => `token_${secret}_${options.expiresIn}`),
  verify: vi.fn((token, secret) => {
    if (token === 'valid_token') {
      return {
        id: '123',
        email: 'test@example.com',
        exp: Math.floor(Date.now() / 1000) + 900
      }
    }
    if (token === 'expired_token') {
      return {
        id: '123',
        email: 'test@example.com',
        exp: Math.floor(Date.now() / 1000) - 900
      }
    }
    throw new Error('Invalid token')
  })
}))

describe('Auth Utils', () => {
  beforeEach(() => {
    resetAllMocks()
  })

  describe('hashPassword', () => {
    it('should hash a password with salt rounds', () => {
      const password = 'testpassword'
      const result = hashPassword(password)
      
      expect(result).toBe('hashed_testpassword_10')
    })
  })

  describe('comparePassword', () => {
    it('should return true for correct password', () => {
      const result = comparePassword('correctpassword', 'somehash')
      expect(result).toBe(true)
    })

    it('should return false for incorrect password', () => {
      const result = comparePassword('wrongpassword', 'somehash')
      expect(result).toBe(false)
    })
  })

  describe('generateToken', () => {
    it('should generate access token', () => {
      const payload = { id: '123', email: 'test@example.com' }
      const result = generateToken(payload, true)
      
      expect(result).toBe('token_test-access-secret_15m')
    })

    it('should generate refresh token', () => {
      const payload = { id: '123', email: 'test@example.com' }
      const result = generateToken(payload, false)
      
      expect(result).toBe('token_test-refresh-secret_7d')
    })
  })

  describe('getTokenExpiry', () => {
    it('should return access token expiry in seconds', () => {
      const result = getTokenExpiry(true)
      expect(result).toBe(900) // 15 minutes = 900 seconds
    })

    it('should return refresh token expiry in seconds', () => {
      const result = getTokenExpiry(false)
      expect(result).toBe(604800) // 7 days = 604800 seconds
    })
  })

  describe('verifyToken', () => {
    it('should verify valid token from request object', () => {
      const mockRequest = {
        headers: {
          get: vi.fn(() => 'Bearer valid_token')
        }
      }
      
      const result = verifyToken(mockRequest, true)
      
      expect(result).toEqual({
        id: '123',
        email: 'test@example.com',
        exp: expect.any(Number)
      })
    })

    it('should verify valid token string', () => {
      const result = verifyToken('valid_token', true)
      
      expect(result).toEqual({
        id: '123',
        email: 'test@example.com',
        exp: expect.any(Number)
      })
    })

    it('should return null for expired token', () => {
      const result = verifyToken('expired_token', true)
      expect(result).toBeNull()
    })

    it('should return null for invalid token', () => {
      const result = verifyToken('invalid_token', true)
      expect(result).toBeNull()
    })

    it('should return null when no authorization header', () => {
      const mockRequest = {
        headers: {
          get: vi.fn(() => null)
        }
      }
      
      const result = verifyToken(mockRequest, true)
      expect(result).toBeNull()
    })
  })

  describe('fetchWithAuth', () => {
    it('should make successful request', async () => {
      global.fetch.mockResolvedValueOnce(mockFetchResponse({ data: 'success' }))
      
      const result = await fetchWithAuth('/api/test')
      
      expect(global.fetch).toHaveBeenCalledWith('/api/test', {
        credentials: 'include'
      })
      expect(await result.json()).toEqual({ data: 'success' })
    })

    it('should retry with refresh token on 401', async () => {
      // First call returns 401
      global.fetch
        .mockResolvedValueOnce(mockFetchResponse({ error: 'Unauthorized' }, 401, false))
        .mockResolvedValueOnce(mockFetchResponse({ success: true })) // refresh call
        .mockResolvedValueOnce(mockFetchResponse({ data: 'success' })) // retry call
      
      const result = await fetchWithAuth('/api/test')
      
      expect(global.fetch).toHaveBeenCalledTimes(3)
      expect(await result.json()).toEqual({ data: 'success' })
    })

    it('should return session expired when refresh fails', async () => {
      // First call returns 401, refresh fails
      global.fetch
        .mockResolvedValueOnce(mockFetchResponse({ error: 'Unauthorized' }, 401, false))
        .mockResolvedValueOnce(mockFetchResponse({ error: 'Refresh failed' }, 401, false))
      
      const result = await fetchWithAuth('/api/test')
      
      expect(result.status).toBe(440)
      expect(await result.json()).toEqual({ message: 'Session expired' })
    })
  })
})