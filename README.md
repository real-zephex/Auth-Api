# JWT Authentication Server

A centralized, production-ready JWT authentication server built with Hono and Cloudflare Workers. Perfect for implementing unified login across multiple applications with a single source of truth for user management.

## Features

- ✅ **User Registration & Login** - Secure authentication with bcryptjs password hashing
- ✅ **JWT Tokens** - HS256 algorithm with 7-day expiration
- ✅ **HTTP-Only Cookies** - XSS protection by default
- ✅ **CORS Enabled** - Accept requests from any domain
- ✅ **Input Validation** - Email format and password strength checks
- ✅ **Auth Status Checking** - Verify authentication without credentials
- ✅ **Centralized Database** - Turso (LibSQL) for multi-app user management
- ✅ **Production Ready** - Secure error handling and proper HTTP status codes

## Quick Start

### Installation

```bash
npm install
```

### Setup Environment Variables

Create a `.env.local` file with the following variables:

```env
# Turso Database
TURSO_URL=libsql://your-database.turso.io
TURSO_AUTH=your-auth-token

# JWT Secret (generate a secure random string)
JWT_SECRET=your-secret-key-here
```

### Generate JWT_SECRET

You can generate a secure JWT secret using:

```bash
# Using Node.js
node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(32).toString('base64'))"

# Using Python
python3 -c "import secrets; print('JWT_SECRET=' + secrets.token_urlsafe(32))"
```

### Running Locally

```bash
npm run dev
```

Server will start at `http://localhost:8787`

### Deploy to Cloudflare

```bash
npm run deploy
```

### Generate Cloudflare Types

```bash
npm run cf-typegen
```

Then update your `src/index.ts`:

```ts
// src/index.ts
const app = new Hono<{ Bindings: CloudflareBindings }>()
```

## API Endpoints

### 1. GET `/` - Health Check

Simple health check endpoint to verify the server is running.

**Request:**
```bash
curl http://localhost:8787/
```

**Response:**
```
Hello Hono!
```

---

### 2. POST `/register` - User Registration

Register a new user with email and password.

**Request:**
```bash
curl -X POST http://localhost:8787/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepass123"
  }'
```

**Success Response (201):**
```json
{
  "message": "User registered successfully"
}
```

Cookie set: `auth_token` (HTTP-only, Secure, 7-day expiration)

**Error Responses:**

Invalid email format (400):
```json
{"error": "Invalid email format"}
```

Password too short (400):
```json
{"error": "Password must be at least 8 characters long"}
```

Missing fields (400):
```json
{"error": "Email and password are required"}
```

User already exists (400):
```json
{"error": "User already exists"}
```

**Validation Rules:**
- Email must be valid format (user@domain.com)
- Password must be at least 8 characters

---

### 3. POST `/login` - User Login

Authenticate a user and receive a JWT token.

**Request:**
```bash
curl -X POST http://localhost:8787/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepass123"
  }'
```

**Success Response (200):**
```json
{
  "message": "Logged in successfully"
}
```

Cookie set: `auth_token` (HTTP-only, Secure, 7-day expiration)

**Error Responses:**

Invalid credentials (401):
```json
{"error": "Invalid credentials"}
```

Invalid email format (400):
```json
{"error": "Invalid email format"}
```

Missing credentials (400):
```json
{"error": "Email and password are required"}
```

---

### 4. GET `/auth-status` - Check Authentication Status

Check if the current request has a valid authentication token.

**Request:**
```bash
curl http://localhost:8787/auth-status \
  -b "auth_token=your-jwt-token"
```

**Response (200):**
```json
{
  "authenticated": true
}
```

Or if not authenticated:
```json
{
  "authenticated": false
}
```

This endpoint is useful for:
- Checking if a user session is still valid
- Protecting frontend routes without making additional requests
- Client apps to determine if re-authentication is needed

---

## Security Features

### Password Security
- Passwords are hashed using **bcryptjs** with 10 salt rounds
- Passwords are never stored in plain text
- Passwords are validated for minimum length (8 characters)

### Token Security
- JWT tokens use **HS256** (HMAC with SHA-256) algorithm
- Tokens expire after **7 days**
- Tokens are stored in **HTTP-only cookies** (prevents XSS attacks)
- Cookies have **Secure flag** (HTTPS only in production)
- Cookies have **SameSite=Lax** (CSRF protection)

### Input Security
- Email format validation using regex
- Missing field validation
- Generic error messages (no information leakage)
- Proper HTTP status codes (400 for client errors, 401 for auth failures)

---

## Multi-App Integration

This auth server can be used as a centralized authentication system for multiple applications. Here's how:

### Frontend Integration Example

```javascript
// Register new user
async function register(email, password) {
  const response = await fetch('http://auth-server.com/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // Include cookies
    body: JSON.stringify({ email, password })
  });
  
  return response.json();
}

// Login existing user
async function login(email, password) {
  const response = await fetch('http://auth-server.com/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // Include cookies
    body: JSON.stringify({ email, password })
  });
  
  return response.json();
}

// Check if user is authenticated
async function checkAuth() {
  const response = await fetch('http://auth-server.com/auth-status', {
    credentials: 'include' // Include cookies
  });
  
  const data = await response.json();
  return data.authenticated;
}

// Usage in your app
(async () => {
  const isAuthenticated = await checkAuth();
  
  if (isAuthenticated) {
    console.log('User is logged in');
  } else {
    console.log('User needs to login');
    // Redirect to login page
  }
})();
```

### React Example

```jsx
import { useEffect, useState } from 'react';

function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check auth status on app load
    fetch('http://auth-server.com/auth-status', {
      credentials: 'include'
    })
      .then(res => res.json())
      .then(data => {
        setAuthenticated(data.authenticated);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {authenticated ? (
        <div>Welcome! You are logged in</div>
      ) : (
        <div>Please log in first</div>
      )}
    </div>
  );
}

export default App;
```

### CORS Configuration

The server accepts requests from any origin:
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, HEAD, PUT, POST, DELETE, PATCH
Access-Control-Allow-Headers: Content-Type
```

This allows your apps on different domains to authenticate against this server.

---

## Troubleshooting

### Issue: "JWT_SECRET not found"
**Solution:** Make sure `JWT_SECRET` is set in your `.env.local` file and the dev server has been restarted after adding it.

### Issue: "Registration fails with 400 error"
**Possible causes:**
- Email already exists in database
- Password is shorter than 8 characters
- Email format is invalid
- Missing `email` or `password` field

Check the error message in the response for details.

### Issue: "Login fails with 401 error"
**Possible causes:**
- User email doesn't exist in database
- Password is incorrect
- Both show "Invalid credentials" for security

### Issue: "Cookies not being set"
**Ensure:**
- In production, use HTTPS (cookies have Secure flag)
- In development, HTTPS flag is disabled
- Client sends `credentials: 'include'` in fetch requests

### Issue: "Auth status always returns false"
**Check:**
- Cookie name is exactly `auth_token`
- Cookie is being sent with request (use `-b` flag in curl or `credentials: 'include'` in fetch)
- Token hasn't expired (7-day expiration)

---

## Database Schema

The app uses Turso (LibSQL) with the following schema:

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

## JWT Token Structure

When a user registers or logs in, they receive a JWT token with the following structure:

**Header:**
```json
{
  "alg": "HS256"
}
```

**Payload:**
```json
{
  "email": "user@example.com",
  "iat": 1773681075,
  "exp": 1774285875
}
```

**Claims:**
- `email` - User's email address
- `iat` - Issued At (Unix timestamp)
- `exp` - Expiration Time (Unix timestamp, 7 days from issue)

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `TURSO_URL` | Yes | Turso database URL |
| `TURSO_AUTH` | Yes | Turso authentication token |
| `JWT_SECRET` | Yes | Secret key for signing JWT tokens (min 32 characters) |

---

## Files Structure

```
├── src/
│   └── index.ts           # Main app with all endpoints
├── lib/
│   ├── auth/
│   │   └── jwt.ts         # JWT sign and verify functions
│   └── db/
│       ├── functions.ts   # Database query functions
│       ├── schema.ts      # Database schema definition
│       └── types.ts       # TypeScript types
├── .env.local             # Environment variables (not tracked)
├── package.json           # Dependencies
└── README.md              # This file
```

---

## Future Enhancements

Potential features to add:

- [ ] Logout endpoint with token revocation
- [ ] Token refresh endpoint to extend sessions
- [ ] User profile endpoint to get user details
- [ ] Rate limiting on registration/login
- [ ] Admin dashboard for user management
- [ ] Email verification for new registrations
- [ ] Password reset functionality
- [ ] OAuth2/Social login integration

---

## License

MIT
