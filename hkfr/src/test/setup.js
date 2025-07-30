import '@testing-library/jest-dom';
import { vi } from 'vitest';
import React from 'react';

// Mock environment variables
process.env.ACCESS_SECRET = 'test-access-secret';
process.env.REFRESH_SECRET = 'test-refresh-secret';
process.env.ACCESS_TOKEN_EXPIRY = '15m';
process.env.REFRESH_TOKEN_EXPIRY = '7d';
process.env.SALT_ROUNDS = '10';
process.env.MONGO = 'mongodb://localhost:27017/test';
process.env.DATABASE = 'test-db';

// Mock Next.js router
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn()
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams()
}));

// Mock Next.js Image component
vi.mock('next/image', () => ({
  default: ({ src, alt, ...props }) => {
    return React.createElement('img', { src, alt, ...props });
  }
}));

// Mock Next.js Link component
vi.mock('next/link', () => ({
  default: ({ children, href, ...props }) => {
    return React.createElement('a', { href, ...props }, children);
  }
}));

// Mock fetch globally
global.fetch = vi.fn();

// Mock MongoDB
vi.mock('@/utils/db', () => ({
  database: {
    collection: vi.fn(() => ({
      findOne: vi.fn(),
      insertOne: vi.fn(),
      updateOne: vi.fn(),
      deleteOne: vi.fn(),
      find: vi.fn(() => ({
        toArray: vi.fn()
      }))
    }))
  }
}));