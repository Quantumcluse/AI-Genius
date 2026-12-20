# AI-Genius Security System

[![CI](https://github.com/Quantumcluse/AI-Genius/actions/workflows/ci.yml/badge.svg)](https://github.com/Quantumcluse/AI-Genius/actions/workflows/ci.yml)

An Express and MongoDB API that shows how to handle logins: short-lived JWT access tokens,
refresh tokens that work once, and role-based access control. It was built for a university
assignment. The AI endpoints return fixed sample data; they only exist to be protected.

## Run

You need Node.js 20 or newer and a MongoDB server.

```bash
npm install
cp .env.example .env    # then fill in the two secrets, as explained in the file
npm run seed            # creates three demo users
npm run dev
```

The server refuses to start if a secret is missing, shorter than 32 characters or used twice.

| Demo user | Password | Role |
|---|---|---|
| admin@example.com | Admin-demo-1 | Admin |
| premium@example.com | Premium-demo-1 | Premium_User |
| free@example.com | Free-demo-1 | Free_User |

`npm run seed` resets only these three users, and does nothing if `NODE_ENV` is `production`.

## Endpoints

| Method and path | Who | What |
|---|---|---|
| `POST /api/auth/login` | Everyone | Checks email and password, returns an access token and sets the refresh cookie |
| `POST /api/auth/refresh` | Refresh cookie | Returns a new access token and replaces the cookie |
| `POST /api/auth/logout` | Everyone | Ends the session and clears the cookie |
| `GET /api/ai/free-model` | All roles | Sample data |
| `POST /api/ai/premium-model` | Admin, Premium_User | Sample data |
| `DELETE /api/ai/purge-cache` | Admin | Sample data |
| `GET /health` | Everyone | Shows that the server is running |

Every answer is JSON with `success` and either the data or a `message`.

```bash
curl -c cookies.txt -H "Content-Type: application/json" \
  -d '{"email":"premium@example.com","password":"Premium-demo-1"}' \
  http://localhost:5000/api/auth/login

curl -X POST -H "Authorization: Bearer <accessToken>" http://localhost:5000/api/ai/premium-model

curl -X POST -b cookies.txt -c cookies.txt http://localhost:5000/api/auth/refresh
```

## How the tokens work

- **Access token**: valid for 15 minutes and sent in the `Authorization` header. It holds the
  user's id, email and role, so no database lookup is needed. A changed role therefore takes effect
  when the token expires.
- **Refresh token**: valid for 7 days and kept in an `HttpOnly`, `SameSite=Strict` cookie that the
  browser sends only to `/api/auth`. It is signed with a different secret, so it cannot be used as an
  access token. The database stores only its SHA-256 hash.
- **Rotation**: each refresh token works once. If an old one is used again, someone may have copied
  it, so all sessions of that user are closed. Two browser tabs that refresh at the same moment also
  trigger this, and the user has to log in again.
- A user can have five sessions at a time. A sixth login closes the oldest one.

Other protections: passwords are hashed with bcrypt, a wrong password and an unknown email get the
same answer, ten failed logins from one address in 15 minutes block further tries, inputs that are
not text never reach the database, and other websites may call the API only if `CORS_ORIGINS` lists them.

Not included: registration, password reset and email verification. The login limit is kept in memory,
so it counts per server process, and behind a reverse proxy Express's `trust proxy` must be set or all
visitors share one limit.

## Test

```bash
npm test
```

The tests send real HTTP requests to the API with a temporary MongoDB server. The first run
downloads that server, which can take some minutes.

## Structure

| Path | Contents |
|---|---|
| `app.js`, `server.js` | The API, and the script that starts it |
| `config/` | Settings and database connection |
| `routes/`, `controllers/` | Endpoints and what they do |
| `middleware/` | Token check, role check, error answers |
| `models/`, `utils/` | User model and token functions |
| `seed/`, `test/` | Demo users and tests |
