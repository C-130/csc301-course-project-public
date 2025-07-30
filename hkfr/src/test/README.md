# Testing Setup for HKFR

This directory contains the testing setup and utilities for the HKFR Next.js application using Vitest.

## Structure

```
src/test/
├── README.md           # This file
├── setup.js           # Global test setup and mocks
├── utils.js            # Basic test utilities
├── test-helpers.js     # Advanced test helpers
└── integration/        # Integration tests
    └── auth-flow.test.js
```

## Test Files Location

- **Unit Tests**: Located alongside the source files in `__tests__` directories
  - `src/utils/__tests__/` - Utility function tests
  - `src/app/ui/__tests__/` - Component tests
  - `src/app/api/auth/*/___tests__/` - API route tests
  - `src/app/__tests__/` - Page component tests

- **Integration Tests**: Located in `src/test/integration/`

## Running Tests

```bash
# Run tests in watch mode
npm run test

# Run tests once
npm run test:run

# Run tests with coverage
npm run test:coverage
```

## Test Categories

### 1. Utility Tests (`src/utils/__tests__/`)
- **auth.test.js**: Tests for authentication utilities
  - Password hashing and comparison
  - JWT token generation and verification
  - Token expiry calculations
  - Authenticated fetch wrapper

- **db.test.js**: Tests for database connection utilities

### 2. Component Tests (`src/app/ui/__tests__/`)
- **button.test.js**: Tests for the Button component
  - Rendering with different props
  - Size variants
  - Event handling
  - Accessibility

### 3. Page Tests (`src/app/__tests__/`)
- **page.test.js**: Tests for the Home page component
  - Rendering of sections and content
  - Navigation functionality
  - Authentication flow integration
  - Loading states

### 4. API Route Tests (`src/app/api/auth/*/___tests__/`)
- **login/route.test.js**: Tests for login endpoint
  - Successful login
  - Invalid credentials
  - Visitor mode
  - Error handling

- **register/route.test.js**: Tests for registration endpoint
  - Successful registration
  - Validation errors
  - Duplicate email handling
  - Error scenarios

### 5. Integration Tests (`src/test/integration/`)
- **auth-flow.test.js**: End-to-end authentication flow tests

## Mocking Strategy

### Global Mocks (setup.js)
- Next.js router (`next/navigation`)
- Next.js Image component (`next/image`)
- Next.js Link component (`next/link`)
- Global fetch API
- MongoDB database connection
- Environment variables

### Component-Specific Mocks
- JWT library (`jsonwebtoken`)
- bcrypt library (`bcryptjs`)
- Database operations
- API responses

## Test Utilities

### Basic Utilities (utils.js)
- `mockUser`: Sample user data
- `mockFetchResponse()`: Helper for mocking fetch responses
- `mockDatabase`: Mock database operations
- `resetAllMocks()`: Reset all mocks between tests

### Advanced Helpers (test-helpers.js)
- `createMockRequest()`: Create Next.js Request objects
- `createMockResponse()`: Create Next.js Response objects
- `createMockCollection()`: Mock database collections
- `testApiRoute()`: Helper for testing API routes
- `mockEnvVars()`: Mock environment variables
- `createTestUser()`: Generate test user data
- `createJwtPayload()`: Generate JWT payloads

## Best Practices

1. **Isolation**: Each test is isolated with proper setup/teardown
2. **Mocking**: External dependencies are mocked to ensure fast, reliable tests
3. **Coverage**: Aim for high test coverage of critical paths
4. **Readability**: Tests are descriptive and easy to understand
5. **Maintainability**: Test utilities reduce code duplication

## Environment Variables

Tests use mock environment variables defined in `setup.js`:
- `ACCESS_SECRET`: JWT access token secret
- `REFRESH_SECRET`: JWT refresh token secret
- `ACCESS_TOKEN_EXPIRY`: Access token expiry time
- `REFRESH_TOKEN_EXPIRY`: Refresh token expiry time
- `SALT_ROUNDS`: bcrypt salt rounds
- `MONGO`: MongoDB connection string
- `DATABASE`: Database name

## Coverage Reports

Coverage reports are generated in the `coverage/` directory when running `npm run test:coverage`. The reports include:
- Line coverage
- Branch coverage
- Function coverage
- Statement coverage

## Adding New Tests

1. Create test files in the appropriate `__tests__` directory
2. Import necessary utilities from `src/test/`
3. Follow the existing naming convention: `*.test.js`
4. Use descriptive test names and group related tests with `describe` blocks
5. Mock external dependencies appropriately
6. Test both success and error scenarios

## Debugging Tests

- Use `console.log` for debugging (mocked by default in setup)
- Run specific test files: `npx vitest run path/to/test.js`
- Use `--reporter=verbose` for detailed output
- Check coverage reports to identify untested code paths