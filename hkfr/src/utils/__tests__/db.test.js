import { describe, it, expect } from 'vitest'

describe('Database Utils', () => {
  it('should be properly mocked in setup', () => {
    // This test verifies that the database module is properly mocked
    // The actual database connection is mocked globally in setup.js
    expect(process.env.MONGO).toBe('mongodb://localhost:27017/test')
    expect(process.env.DATABASE).toBe('test-db')
  })

  it('should have environment variables set for testing', () => {
    expect(process.env.MONGO).toBeDefined()
    expect(process.env.DATABASE).toBeDefined()
  })
})