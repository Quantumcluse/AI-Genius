# AI-Genius-Security-System

A robust Node.js + Express backend assignment demonstrating JWT Authentication, Refresh Tokens, and Role-Based Access Control (RBAC).

## Features

- **JWT Authentication architecture:** Separating short-lived access tokens and long-lived refresh tokens.
- **Refresh Token Rotation:** Refresh tokens are securely stored in the DB whitelist as well as an HttpOnly cookie to mitigate XSS and CSRF attacks.
- **Role-Based Access Control (RBAC):** Middleware for flexible authorization (`Admin`, `Premium_User`, `Free_User`).
- **Secure Password Hashing:** Using `bcryptjs` with salting.
- **Global Error Handling:** Centralized async error handing avoiding try-catch duplication.

## Installation

1. Clean install dependencies:
   ```bash
   npm install
   ```

2. Configure environment:
   - Copy `.env.example` to `.env`
   - Fill in your MongoDB URI and set a secure `JWT_SECRET`.
   ```bash
   cp .env.example .env
   ```

## Environment Setup

The `.env` file should include:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ai_genius_db
JWT_SECRET=supersecret123456
ACCESS_TOKEN_EXPIRES=15m
REFRESH_TOKEN_EXPIRES=7d
NODE_ENV=development
```

## Running the Server

- To start the server in development mode (using nodemon):
  ```bash
  npm run dev
  ```
- To start the server normally:
  ```bash
  npm start
  ```

## Seeding the Database

Populate your database with the required mock users (Admin, Premium, Free):

```bash
npm run seed
```

## API Documentation

### Authentication Routes (`/api/auth`)

#### `POST /login`
Authenticates a user and generates tokens.
- **Body:** `{ "email": "user@email.com", "password": "password123" }`
- **Response:** `{ "success": true, "accessToken": "..." }` and a `Set-Cookie` header for the refresh token.

#### `POST /refresh`
Generates a new access token using a valid HttpOnly refresh cookie.
- **Requirements:** Read refresh cookie, verify against DB.
- **Response:** `{ "success": true, "accessToken": "..." }`

#### `POST /logout`
Clears the refresh token cookie and removes it from the user's whitelist in the database.

### AI Endpoints (`/api/ai`) - Protected

#### `GET /free-model`
- **Access:** `Admin`, `Premium_User`, `Free_User`
- **Purpose:** Mock return for basic models.

#### `POST /premium-model`
- **Access:** `Admin`, `Premium_User`
- **Purpose:** Mock return for premium AI.

#### `DELETE /purge-cache`
- **Access:** `Admin`
- **Purpose:** Admin-only destructive operation mockup.

## Workflows

### Authentication Workflow
1. User logs in with email and password.
2. Verified against DB + bcrypt.
3. Access Token handed back directly in JSON; Refresh Token added to DB Whitelist and returned as a secure/httpOnly cookie.

### Refresh Token Workflow
1. Short-lived Access Token expires (15m).
2. Client calls `/api/auth/refresh` sending the secure `jwt` cookie automatically.
3. Backend validates JWT signature, database whitelist, then rotates the Access Token.

### Security and RBAC Considerations
- **Password Hashes:** Never store plaintext. Handled via `pre('save')` Mongoose hooks.
- **HttpOnly Cookies:** Prevents javascript access to the refresh token reducing XSS vector damage.
- **Role Validation:** `restrictTo(...roles)` blocks any user whose role does not overlap the route requirements.