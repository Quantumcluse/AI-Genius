# AI-Genius Security System

A production-style Node.js + Express backend project for university assignment focused on JWT Authentication, Refresh Tokens, and Role-Based Access Control (RBAC).

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Environment Setup](#environment-setup)
- [Running the Server](#running-the-server)
- [Seeding the Database](#seeding-the-database)
- [API Documentation](#api-documentation)
- [Authentication Workflow](#authentication-workflow)
- [Refresh Token Workflow](#refresh-token-workflow)
- [RBAC Workflow](#rbac-workflow)
- [Security Considerations](#security-considerations)
- [Test Users](#test-users)

## Features

✅ **JWT Authentication** - Secure token-based authentication  
✅ **Access & Refresh Tokens** - 15-minute access tokens with 7-day refresh tokens  
✅ **Refresh Token Whitelist** - Database-backed token validation  
✅ **Role-Based Access Control** - Three user roles with granular permissions  
✅ **Password Hashing** - bcryptjs for secure password storage  
✅ **Secure Cookies** - httpOnly, secure, sameSite:strict refresh tokens  
✅ **Centralized Error Handling** - Consistent JSON error responses  
✅ **Modular Architecture** - Clean separation of concerns  
✅ **MongoDB Integration** - Mongoose schemas with validation  
✅ **CORS Support** - Cross-origin resource sharing  

## Technology Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (jsonwebtoken)
- **Password Security:** bcryptjs
- **Utilities:** 
  - cookie-parser - Cookie parsing
  - dotenv - Environment variables
  - express-async-handler - Async error handling
  - cors - Cross-origin support

## Project Structure

```
AI-Genius/
├── controllers/
│   ├── authController.js          # Authentication logic
│   └── aiController.js            # AI feature logic
├── middleware/
│   ├── authMiddleware.js          # JWT verification (protect)
│   ├── roleMiddleware.js          # RBAC enforcement (restrictTo)
│   └── errorMiddleware.js         # Centralized error handling
├── models/
│   └── User.js                    # User schema and methods
├── routes/
│   ├── authRoutes.js              # Authentication endpoints
│   └── aiRoutes.js                # AI feature endpoints
├── utils/
│   └── tokenUtils.js              # Token generation/verification
├── config/
│   └── db.js                      # MongoDB connection
├── seed/
│   └── seedUsers.js               # Database seeding script
├── .env.example                   # Environment variables template
├── package.json                   # Project dependencies
├── server.js                      # Express app initialization
└── README.md                      # Project documentation
```

## Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/Quantumcluse/AI-Genius.git
   cd AI-Genius
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file**
   ```bash
   cp .env.example .env
   ```

## Environment Setup

Edit `.env` file with your configuration:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/ai-genius-security
JWT_SECRET=your_secret_key_here_change_in_production
ACCESS_TOKEN_EXPIRES=15m
REFRESH_TOKEN_EXPIRES=7d
NODE_ENV=development
```

### Environment Variables Explained

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `MONGO_URI` | MongoDB connection string | - |
| `JWT_SECRET` | Secret key for signing JWTs | - |
| `ACCESS_TOKEN_EXPIRES` | Access token expiration | 15m |
| `REFRESH_TOKEN_EXPIRES` | Refresh token expiration | 7d |
| `NODE_ENV` | Environment (development/production) | development |

## Running the Server

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:5000`

### Health Check
```bash
curl http://localhost:5000/health
```

## Seeding the Database

Populate the database with test users:

```bash
npm run seed
```

This creates three test users with different roles:

| Email | Password | Role |
|-------|----------|------|
| admin@aigenius.com | Admin123 | Admin |
| premium@aigenius.com | Premium123 | Premium_User |
| free@aigenius.com | Free123 | Free_User |

## API Documentation

### Authentication Endpoints

#### 1. Login
**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "user@aigenius.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

**Notes:**
- Refresh token is set in httpOnly cookie automatically
- Access token expires in 15 minutes
- Use access token for subsequent API requests

---

#### 2. Refresh Token
**Endpoint:** `POST /api/auth/refresh`

**Headers:**
```
Cookie: refreshToken=<refresh_token>
```

**Success Response (200):**
```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Refresh token is not valid"
}
```

**Notes:**
- Refresh token must be valid and exist in database
- Returns new access token
- Refresh token remains valid for 7 days

---

#### 3. Logout
**Endpoint:** `POST /api/auth/logout`

**Headers:**
```
Cookie: refreshToken=<refresh_token>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Notes:**
- Removes refresh token from database
- Clears refresh token cookie
- Access token continues to work until expiration

---

### AI Feature Endpoints

#### 1. Free AI Model
**Endpoint:** `GET /api/ai/free-model`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Allowed Roles:** Admin, Premium_User, Free_User

**Success Response (200):**
```json
{
  "success": true,
  "message": "Free AI Model Access Granted",
  "data": {
    "model": "gpt-3.5-turbo",
    "tier": "free",
    "maxTokens": 1000,
    "requestsPerMinute": 3
  }
}
```

---

#### 2. Premium AI Model
**Endpoint:** `POST /api/ai/premium-model`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Allowed Roles:** Admin, Premium_User

**Success Response (200):**
```json
{
  "success": true,
  "message": "Premium AI Model Access Granted",
  "data": {
    "model": "gpt-4",
    "tier": "premium",
    "maxTokens": 8000,
    "requestsPerMinute": 60,
    "advancedFeatures": [
      "image_generation",
      "code_analysis",
      "advanced_reasoning"
    ]
  }
}
```

**Error Response (403) - Forbidden:**
```json
{
  "success": false,
  "message": "User role Free_User is not authorized to access this resource"
}
```

---

#### 3. Purge Cache
**Endpoint:** `DELETE /api/ai/purge-cache`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Allowed Roles:** Admin only

**Success Response (200):**
```json
{
  "success": true,
  "message": "AI Cache Purged Successfully",
  "data": {
    "cacheSize": "2.5GB",
    "itemsCleared": 15234,
    "timestamp": "2026-06-05T10:30:45.123Z"
  }
}
```

**Error Response (403) - Forbidden:**
```json
{
  "success": false,
  "message": "User role Premium_User is not authorized to access this resource"
}
```

---

## Authentication Workflow

### Access Token Generation Flow

```
1. User submits login credentials
   ↓
2. Server finds user by email
   ↓
3. Server compares password with bcrypt
   ↓
4. If match:
   - Generate 15-minute access token
   - Generate 7-day refresh token
   - Store refresh token in database
   - Set refresh token in secure httpOnly cookie
   - Return access token in response
   ↓
5. Client stores access token in memory
6. Client includes access token in Authorization header for API requests
```

### Token Structure

**Access Token Payload (15 minutes):**
```json
{
  "id": "user_id",
  "email": "user@example.com",
  "role": "Admin",
  "iat": 1717588245,
  "exp": 1717589145
}
```

**Refresh Token Payload (7 days):**
```json
{
  "id": "user_id",
  "email": "user@example.com",
  "role": "Admin",
  "iat": 1717588245,
  "exp": 1718193045
}
```

## Refresh Token Workflow

### Token Refresh Flow

```
1. Access token expires (after 15 minutes)
   ↓
2. Client automatically calls refresh endpoint
   - Sends refresh token from cookie
   ↓
3. Server verifies refresh token
   ↓
4. Server checks if token exists in database whitelist
   ↓
5. If valid:
   - Generate new access token (15 minutes)
   - Return new access token
   ↓
6. Client stores new access token
7. Client retries original request with new token
```

### Database Token Management

**User Document:**
```javascript
{
  _id: ObjectId,
  email: "user@example.com",
  password: "hashed_password",
  role: "Admin",
  refreshTokens: [
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  ],
  createdAt: ISODate,
  updatedAt: ISODate
}
```

**Token Whitelist Maintenance:**
- Each refresh token is stored in user's `refreshTokens` array
- On logout, token is removed from array
- On token refresh, old token remains valid (can have multiple active tokens)
- Only tokens in database are accepted for refresh

## RBAC Workflow

### Three-Tier Role System

```
┌─────────────┬──────────────────┬──────────────────┐
│    Admin    │  Premium_User    │   Free_User      │
├─────────────┼──────────────────┼──────────────────┤
│ Highest     │  Medium Access   │  Limited Access  │
│ Privileges  │                  │                  │
└─────────────┴──────────────────┴──────────────────┘
```

### Access Matrix

| Endpoint | Admin | Premium_User | Free_User |
|----------|:-----:|:------------:|:---------:|
| `/api/ai/free-model` | ✅ | ✅ | ✅ |
| `/api/ai/premium-model` | ✅ | ✅ | ❌ |
| `/api/ai/purge-cache` | ✅ | ❌ | ❌ |

### Role-Based Authorization Flow

```
1. Protected endpoint receives request
   ↓
2. authMiddleware (protect) verifies access token
   - Decodes JWT
   - Extracts user role
   - Attaches user to req.user
   ↓
3. roleMiddleware (restrictTo) checks user role
   - Gets allowed roles from route definition
   - Compares req.user.role with allowed roles
   ↓
4. If role matches:
   - Process request normally
   ↓
5. If role doesn't match:
   - Return 403 Forbidden
```

### Example: Enforcing Roles

```javascript
// Only Admin can access this
router.delete("/api/ai/purge-cache", 
  protect,                    // Verify token first
  restrictTo("Admin"),        // Then check role
  purgeCache
);

// Admin or Premium can access this
router.post("/api/ai/premium-model",
  protect,
  restrictTo("Admin", "Premium_User"),
  getPremiumModel
);

// Everyone can access this (if authenticated)
router.get("/api/ai/free-model",
  protect,
  restrictTo("Admin", "Premium_User", "Free_User"),
  getFreeModel
);
```

## Security Considerations

### Password Security

✅ **Passwords are hashed with bcryptjs**
- Salt rounds: 10
- Hash function: bcryptjs (industry-standard)
- Never stored as plaintext
- Compared using `bcryptjs.compare()` during login

### JWT Security

✅ **Short-lived access tokens (15 minutes)**
- Limits window if token is compromised
- Requires refresh token to extend session

✅ **Refresh tokens stored in secure cookies**
- `httpOnly` flag prevents JavaScript access
- `secure` flag requires HTTPS in production
- `sameSite: strict` prevents CSRF attacks

✅ **JWT payload never includes password**
- Only stores: id, email, role
- Password verification only during login

### Database Whitelist

✅ **Refresh tokens validated against database**
- Token must exist in user's `refreshTokens` array
- Prevents use of revoked tokens after logout
- Allows multiple simultaneous sessions

### CORS Protection

✅ **CORS configured per environment**
- Production: Restricts to specific origins
- Development: Allows all origins for testing

### Error Handling

✅ **Generic error messages**
- "Invalid credentials" instead of "email not found"
- Prevents user enumeration attacks
- Detailed logs only in development

### Best Practices

1. **Use HTTPS in production** - Ensures secure cookie transmission
2. **Rotate JWT_SECRET** - Change secret key periodically
3. **Monitor token refresh** - Track unusual refresh patterns
4. **Implement rate limiting** - Prevent brute force attacks
5. **Log security events** - Track failed logins and access denials
6. **Use strong passwords** - Enforce minimum length requirements
7. **Validate input** - Sanitize email and password inputs

## Test Users

Three default users are created when seeding:

### Admin User
```
Email: admin@aigenius.com
Password: Admin123
Role: Admin
```

### Premium User
```
Email: premium@aigenius.com
Password: Premium123
Role: Premium_User
```

### Free User
```
Email: free@aigenius.com
Password: Free123
Role: Free_User
```

## Usage Example

### Step 1: Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"premium@aigenius.com","password":"Premium123"}' \
  -c cookies.txt
```

Response:
```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Step 2: Use Access Token
```bash
curl -X GET http://localhost:5000/api/ai/premium-model \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -b cookies.txt
```

Response:
```json
{
  "success": true,
  "message": "Premium AI Model Access Granted",
  "data": {
    "model": "gpt-4",
    "tier": "premium",
    "maxTokens": 8000,
    "requestsPerMinute": 60
  }
}
```

### Step 3: Refresh Token (when access token expires)
```bash
curl -X POST http://localhost:5000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

Response:
```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Step 4: Logout
```bash
curl -X POST http://localhost:5000/api/auth/logout \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

Response:
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

## Learning Outcomes

This project demonstrates:

✅ JWT authentication and token-based security  
✅ Refresh token implementation with database whitelist  
✅ Password hashing with bcryptjs  
✅ Role-based access control (RBAC)  
✅ Secure cookie handling  
✅ Middleware architecture  
✅ Express.js best practices  
✅ MongoDB/Mongoose integration  
✅ Error handling and validation  
✅ RESTful API design  
✅ Modular code organization  

## License

ISC
