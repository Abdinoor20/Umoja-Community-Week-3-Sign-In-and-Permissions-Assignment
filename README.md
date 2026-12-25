# Umoja Community — Week 3: Sign-In and Permissions

Complete NestJS + MongoDB/Mongoose project, built on the Week 2 Core Data Layer.

## Setup
1. Use Node.js 20+ and ensure MongoDB is running (or set Atlas URI).
2. Run `npm install`.
3. Copy `.env.example` to `.env`; replace both JWT secrets with different long random values.
4. Run `npm run build` then `npm run start:dev`.
5. API listens on `http://localhost:3000`.

Never commit `.env`. Do not use the example JWT secrets outside local development.

## Authentication endpoints
- `POST /api/auth/register` (public): name, email, password (minimum 8 chars), optional bio/location/avatar/skills.
- `POST /api/auth/login` (public): returns `accessToken`, sets `refresh_token` as HttpOnly cookie.
- `POST /api/auth/refresh` (public): rotates refresh cookie and returns a new access token.
- `POST /api/auth/logout` (protected): revokes refresh token and clears cookie.

Protected requests use `Authorization: Bearer ACCESS_TOKEN`. Access tokens expire in 15 minutes; refresh tokens expire in 7 days. The refresh cookie is HttpOnly, SameSite Strict, scoped to `/api/auth`, and Secure in production.

## Communities
- `GET /api/communities` and `GET /api/communities/:id` require sign-in.
- `POST /api/communities` requires sign-in. Body contains only `name` and optional `description`; creator is derived from `@CurrentUser()` and becomes admin.
- `POST /api/communities/:id/members` adds the signed-in user; no userId body field is accepted.
- `PATCH /api/communities/:id` requires community admin membership; non-admin gets 403.

## Quick test
Register, login, copy accessToken, then create a community with Bearer token. Use the returned community `_id` for PATCH. To test 403, register/login a second account and attempt the same PATCH.

Refresh test: preserve the `refresh_token` cookie from login and send it to `/api/auth/refresh`; the response sets a new cookie. Reusing the old cookie must fail. Logout requires a valid access token and clears the stored refresh hash.

## Notes
- Passwords and refresh tokens are bcrypt-hashed (12 rounds); hash fields use `select: false`.
- Global JwtAuthGuard protects by default; only register/login/refresh are public.
- Membership role checks are enforced by CommunityRolesGuard.
- This learning implementation stores one refresh hash per user, so a new login invalidates the prior session. Production deployments should use atomic refresh rotation, rate limiting, explicit CORS origins, CSRF protections appropriate to the frontend, and MongoDB transactions for community/admin creation.
