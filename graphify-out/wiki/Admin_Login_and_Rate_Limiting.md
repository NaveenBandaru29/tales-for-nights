# Admin Login and Rate Limiting

> 24 nodes · cohesion 0.14

## Key Concepts

- **login/route.ts** (17 connections) — `app/api/auth/login/route.ts`
- **loginRateLimit.ts** (10 connections) — `app/lib/loginRateLimit.ts`
- **User.ts** (10 connections) — `app/models/User.ts`
- **POST()** (9 connections) — `app/api/auth/login/route.ts`
- **generateToken()** (4 connections) — `app/lib/jwt.ts`
- **LoginAttempt.ts** (4 connections) — `app/models/LoginAttempt.ts`
- **clearLoginFailures()** (3 connections) — `app/lib/loginRateLimit.ts`
- **clientIp()** (3 connections) — `app/lib/loginRateLimit.ts`
- **isLoginBlocked()** (3 connections) — `app/lib/loginRateLimit.ts`
- **loginAttemptKeys()** (3 connections) — `app/lib/loginRateLimit.ts`
- **recordLoginFailure()** (3 connections) — `app/lib/loginRateLimit.ts`
- **scrypt** (3 connections) — `app/models/User.ts`
- **tooManyAttempts()** (2 connections) — `app/api/auth/login/route.ts`
- **LOGIN_WINDOW_MS** (2 connections) — `app/lib/loginRateLimit.ts`
- **hashPassword()** (2 connections) — `app/models/User.ts`
- **IUser** (2 connections) — `app/models/User.ts`
- **verifyPassword()** (2 connections) — `app/models/User.ts`
- **MAX_LOGIN_FAILURES** (1 connections) — `app/lib/loginRateLimit.ts`
- **ILoginAttempt** (1 connections) — `app/models/LoginAttempt.ts`
- **LoginAttemptSchema** (1 connections) — `app/models/LoginAttempt.ts`
- **.comparePassword()** (1 connections) — `app/models/User.ts`
- **UserSchema** (1 connections) — `app/models/User.ts`
- **ref_crypto** (1 connections)
- **ref_util** (1 connections)

## Relationships

- [API Routes and Server Data](API_Routes_and_Server_Data.md) (11 shared connections)
- [Client Data Hooks and Actions](Client_Data_Hooks_and_Actions.md) (2 shared connections)

## Source Files

- `app/api/auth/login/route.ts`
- `app/lib/jwt.ts`
- `app/lib/loginRateLimit.ts`
- `app/models/LoginAttempt.ts`
- `app/models/User.ts`

## Audit Trail

- EXTRACTED: 51 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*