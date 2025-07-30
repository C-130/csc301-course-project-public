import { vi } from 'vitest'

/**
 * Helper to create a mock Next.js Request object
 */
export const createMockRequest = (body = {}, headers = {}, method = 'POST') => ({
  json: vi.fn().mockResolvedValue(body),
  headers: {
    get: vi.fn((key) => headers[key] || null)
  },
  method,
  url: 'http://localhost:3000/api/test'
})

/**
 * Helper to create a mock Next.js Response object
 */
export const createMockResponse = (data = {}, status = 200) => ({
  json: vi.fn().mockResolvedValue(data),
  status,
  headers: new Map(),
  ok: status >= 200 && status < 300
})

/**
 * Helper to mock database collections with common methods
 */
export const createMockCollection = () => ({
  findOne: vi.fn(),
  insertOne: vi.fn(),
  updateOne: vi.fn(),
  deleteOne: vi.fn(),
  find: vi.fn(() => ({
    toArray: vi.fn(),
    limit: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    sort: vi.fn().mockReturnThis()
  })),
  countDocuments: vi.fn(),
  createIndex: vi.fn()
})

/**
 * Helper to mock the entire database
 */
export const createMockDatabase = () => ({
  collection: vi.fn(() => createMockCollection())
})

/**
 * Helper to test API route handlers
 */
export const testApiRoute = async (handler, requestData = {}, expectedStatus = 200) => {
  const request = createMockRequest(requestData)
  const response = await handler(request)
  
  expect(response.status).toBe(expectedStatus)
  return response
}

/**
 * Helper to mock environment variables for tests
 */
export const mockEnvVars = (vars = {}) => {
  const originalEnv = { ...process.env }
  
  Object.assign(process.env, {
    ACCESS_SECRET: 'test-access-secret',
    REFRESH_SECRET: 'test-refresh-secret',
    ACCESS_TOKEN_EXPIRY: '15m',
    REFRESH_TOKEN_EXPIRY: '7d',
    SALT_ROUNDS: '10',
    MONGO: 'mongodb://localhost:27017/test',
    DATABASE: 'test-db',
    ...vars
  })
  
  return () => {
    process.env = originalEnv
  }
}

/**
 * Helper to create test user data
 */
export const createTestUser = (overrides = {}) => ({
  _id: '507f1f77bcf86cd799439011',
  email: 'test@example.com',
  password: '$2a$10$hashedpassword',
  firstName: 'John',
  lastName: 'Doe',
  role: 'USER',
  profilePicture: '',
  phone: '',
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides
})

/**
 * Helper to create JWT payload
 */
export const createJwtPayload = (overrides = {}) => ({
  id: '507f1f77bcf86cd799439011',
  email: 'test@example.com',
  role: 'USER',
  exp: Math.floor(Date.now() / 1000) + 900, // 15 minutes from now
  iat: Math.floor(Date.now() / 1000),
  ...overrides
})

/**
 * Helper to wait for async operations in tests
 */
export const waitForAsync = (ms = 0) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * Helper to create mock cookies
 */
export const createMockCookies = (cookies = {}) => {
  const cookieString = Object.entries(cookies)
    .map(([key, value]) => `${key}=${value}`)
    .join('; ')
  
  return {
    get: vi.fn((key) => cookies[key]),
    set: vi.fn(),
    delete: vi.fn(),
    toString: () => cookieString
  }
}