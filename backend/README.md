# Backend — Express + PostgreSQL

## Run without Docker
```bash
cd backend
npm install
export PORT=4000
export DATABASE_URL='postgres://insurance:password@localhost:5432/insurance_demo'
export JWT_SECRET='replace-this-with-a-long-random-secret'
npm run dev
```
Create the database and apply `db/init.sql` before starting. The API seeds two sample accounts at startup.

## Auth flow
- Login: `POST /api/auth/login` accepts `email` or `username` plus password.
- Registration step 1: `POST /api/auth/register/request-otp` validates the form and creates a 10-minute hashed OTP.
- Registration step 2: `POST /api/auth/register` verifies the OTP, hashes the password using bcrypt, and inserts a customer account.
- Forgot username: `POST /api/auth/forgot-username`.
- Password reset step 1: `POST /api/auth/password/request-reset`.
- Password reset step 2: `POST /api/auth/password/reset`.

OTP is deliberately simulated and returned only when `NODE_ENV` is not `production`. It is not an email/SMS service. Do not deploy this OTP mechanism to production.

## Authenticated API
Send `Authorization: Bearer <token>`:
- `GET /api/me`
- `GET /api/dashboard`
- `POST /api/claims`

Admin role:
- `GET /api/admin/summary`


## Additional customer-service endpoints
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| GET | `/api/branches` | No | Search sample branch directory |
| GET | `/api/faqs` | No | FAQ content |
| POST | `/api/callback` | No | Save simulated callback request |
| POST | `/api/feedback` | No | Save customer feedback |
| GET | `/api/claims/track/:claimId` | Yes | Track a claim owned by the logged-in user |

Callback and contact submissions are stored in PostgreSQL. The application does not send emails, place phone calls, create insurance policies, or submit claims to a real insurer.
