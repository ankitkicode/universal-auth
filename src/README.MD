# universal-auth

Universal role-agnostic RBAC + ABAC auth boilerplate for MERN projects.

## Features
- JWT access tokens + refresh-token rotation (HttpOnly cookies)
- Refresh tokens stored hashed in DB with rotation & revoke
- RBAC middleware for simple role checks
- ABAC policy engine (policies.json) for attribute/context based rules
- Minimal, plug-and-play structure for reuse across projects

## Quick start
1. Copy this folder to your project.
2. `cp .env.example .env` and fill values.
3. `npm install`
4. `npm run seed` (creates sample users)
5. `npm run dev`

## Usage
- Auth routes: `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`
- Protect routes: `auth` middleware
- Role quick-check: `rbac(['admin','manager'])`
- Policy check: `abac('resourceType','action')` (attach `req.resource` in controller)

Edit `src/policies/policies.json` to define your domain rules.
