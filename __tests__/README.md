# Backend Unit Tests

This directory contains unit tests for the Hotel Booking API backend.

## Test Structure

- `setup.js` - Test database setup and teardown utilities
- `models/` - Tests for data models (Hotel, User)
- `controllers/` - Tests for controllers (HotelController, AuthController)
- `utils/` - Tests for utility functions (JWT, password hashing)
- `middleware/` - Tests for middleware (authMiddleware)

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

## Test Database

Tests use a separate SQLite database (`test_data/test_hotel_booking.db`) that is automatically created and cleaned up. The test database is isolated from the main database.

## Coverage

The test suite covers:
- ✅ Hotel Model (CRUD operations)
- ✅ User Model (authentication, password verification)
- ✅ HotelController (all endpoints)
- ✅ JWT utilities (token generation/verification)
- ✅ Password utilities (hashing/comparison)
- ✅ Auth middleware (token validation)

## Writing New Tests

1. Create test files in the appropriate `__tests__` subdirectory
2. Use the test database setup from `setup.js`
3. Follow the existing test patterns
4. Mock external dependencies as needed

