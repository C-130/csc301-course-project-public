import { vi } from 'vitest'

// Mock user data for testing
export const mockUser = {
  _id: '507f1f77bcf86cd799439011',
  email: 'test@example.com',
  password: '$2a$10$hashedpassword',
  firstName: 'John',
  lastName: 'Doe',
  role: 'USER',
  profilePicture: '',
  phone: ''
}

// Mock JWT tokens
export const mockAccessToken = 'mock.access.token'
export const mockRefreshToken = 'mock.refresh.token'

// Mock decoded JWT payload
export const mockDecodedToken = {
  id: mockUser._id,
  email: mockUser.email,
  role: mockUser.role,
  exp: Math.floor(Date.now() / 1000) + 900 // 15 minutes from now
}

// Helper to mock fetch responses
export const mockFetchResponse = (data, status = 200, ok = true) => {
  return Promise.resolve({
    ok,
    status,
    json: () => Promise.resolve(data),
    headers: new Headers(),
    text: () => Promise.resolve(JSON.stringify(data))
  })
}

// Helper to mock database operations
export const mockDatabase = {
  findOne: vi.fn(),
  insertOne: vi.fn(),
  updateOne: vi.fn(),
  deleteOne: vi.fn(),
  find: vi.fn(() => ({
    toArray: vi.fn()
  }))
}

// Helper to reset all mocks
export const resetAllMocks = () => {
  vi.clearAllMocks()
  global.fetch.mockClear()
}

// Helper to mock Next.js request object
export const mockNextRequest = (body = {}, headers = {}) => ({
  json: () => Promise.resolve(body),
  headers: new Map(Object.entries(headers))
})

// Helper to mock Next.js response
export const mockNextResponse = (data, status = 200) => ({
  json: vi.fn(() => data),
  status,
  headers: new Map()
})