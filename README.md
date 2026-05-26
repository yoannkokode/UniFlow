# UniFlow

UniFlow is a student management platform built for Pigier Bénin. It centralizes academic schedules, mentor search, messaging, notifications, premium access, and admin controls in a full-stack web application.

## Table of Contents

- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Security](#security)
- [Backend Overview](#backend-overview)
- [Frontend Overview](#frontend-overview)
- [Database and Data Model](#database-and-data-model)
- [Main Interactions and Action Flows](#main-interactions-and-action-flows)
- [Authentication and Authorization](#authentication-and-authorization)
- [Running the Project](#running-the-project)
- [Important Files and Folders](#important-files-and-folders)
- [Deployment Notes](#deployment-notes)

## Architecture

UniFlow is a two-part project:

- `uniflow-backend/` — Express API server with Prisma ORM, authentication, email, payment, notifications, and chat
- `uniflow-frontend/` — Next.js React client with UI pages, API integration, and student/admin experience

Both parts communicate through JSON REST endpoints under `/api` and use HTTP-only cookies for authentication.

## Tech Stack

### Backend Technologies
- **Node.js**: Runtime environment for server-side JavaScript.
- **Express.js (v5.2.1)**: Web framework for building RESTful APIs.
- **Prisma (v5.22.0)**: ORM for database management with type-safe queries.
- **SQLite**: Relational database for development (can be replaced with PostgreSQL in production).
- **JWT (jsonwebtoken v9.0.3)**: For token-based authentication.
- **bcryptjs (v3.0.3)**: For password hashing.
- **Nodemailer (v8.0.5)**: For sending emails.
- **Socket.io (v4.8.3)**: For real-time communication (chat).
- **Helmet (v8.1.0)**: Security middleware for setting HTTP headers.
- **CORS (v2.8.6)**: For handling cross-origin requests.
- **Morgan (v1.10.1)**: HTTP request logger.
- **Cookie-parser (v1.4.7)**: For parsing cookies.
- **Zod (v4.3.6)**: For schema validation.

### Frontend Technologies
- **Next.js (v16.2.3)**: React framework for server-side rendering and static site generation.
- **React (v19.2.4)**: Library for building user interfaces.
- **TypeScript (v5)**: Typed superset of JavaScript.
- **Tailwind CSS (v4)**: Utility-first CSS framework.
- **Framer Motion (v12.38.0)**: Animation library for React.
- **Three.js (v0.183.2) with @react-three/fiber (v9.6.0) and @react-three/drei (v10.7.7)**: For 3D graphics and animations.
- **GSAP (v3.15.0) with @gsap/react (v2.1.2)**: Advanced animation library.
- **Lucide React (v1.8.0)**: Icon library.
- **clsx (v2.1.1) and tailwind-merge (v3.5.0)**: Utility for conditional CSS classes.

### Development Tools
- **Nodemon (v3.1.14)**: For auto-restarting the backend server during development.
- **ESLint (v9)**: For code linting.
- **Prisma CLI (v5.22.0)**: For database schema management.
- **VS Code**: Recommended IDE with friendly setup.

## Security

UniFlow implements several security measures to protect user data and prevent common vulnerabilities.

### Backend Security
- **Authentication**: JWT-based authentication with tokens stored in HTTP-only cookies to prevent XSS attacks. Passwords are hashed using bcryptjs.
- **Authorization**: Role-based access control with middleware for protecting routes (protect, adminOnly, premiumOnly, delegueOnly).
- **Security Headers**: Helmet middleware sets secure HTTP headers to protect against common attacks like XSS, clickjacking, and MIME sniffing.
- **CORS**: Configured to allow requests only from the frontend origin with credentials.
- **Input Validation**: Zod schemas for validating request data.
- **Error Handling**: Centralized error handling to avoid leaking sensitive information.
- **Webhook Security**: Signature verification for payment webhooks.
- **Environment Variables**: Sensitive data like JWT_SECRET, database URLs, and email credentials are stored in environment variables.

### Frontend Security
- **API Communication**: All API requests include credentials and use HTTPS in production. Error handling prevents exposure of internal errors.
- **Authentication State**: Client-side authentication managed securely, with automatic redirects for unauthenticated users.
- **No Sensitive Data Storage**: No sensitive information is stored in local storage or session storage.

### Database Security
- **Prisma ORM**: Provides type-safe queries and prevents SQL injection.
- **SQLite in Development**: For ease of setup; production should use a secure database like PostgreSQL with proper access controls.

### General Security Practices
- **HTTPS**: Enforced in production to encrypt data in transit.
- **Regular Updates**: Dependencies are kept up to date to patch known vulnerabilities.
- **Code Reviews**: Recommended for reviewing security implementations.
- **Logging**: Morgan for request logging to monitor for suspicious activity.

For production deployment, ensure secure configuration of secrets, enable HTTPS, and use a production-grade database.

## Backend Overview

### Backend entrypoint

- `uniflow-backend/server.js` starts the HTTP server and initializes Socket.io.
- `uniflow-backend/src/app.js` configures Express middleware, CORS, routes, error handling, and the root API route.

### Main backend layers

- **Routes**: `uniflow-backend/src/routes/` registers API endpoints.
- **Controllers**: `uniflow-backend/src/controllers/` handle HTTP requests and responses.
- **Services**: `uniflow-backend/src/services/` contain business logic and Prisma queries.
- **Middleware**: `uniflow-backend/src/middlewares/` enforce auth, error handling, and webhook signatures.
- **Utils**: `uniflow-backend/src/utils/` provide common helpers like `ApiError`, `ApiResponse`, `catchAsync`, and cookie helpers.

### API route structure

Routes are mounted under `/api` in `src/routes/index.js`:

- `/api/auth`
- `/api/schedules`
- `/api/rooms`
- `/api/notifications`
- `/api/mentors` + `/api/mentors/apply`
- `/api/chat`
- `/api/payments`
- `/api/admin`
- `/api/filieres`

### Backend middleware

- `helmet()` for security headers
- `cors()` allowing frontend origin and credentials
- `express.json()` for JSON parsing and raw request access
- `cookie-parser()` to read authentication cookies
- `morgan()` for request logging
- Centralized error handler with `ApiError`

## Frontend Overview

### Frontend entrypoint

- `uniflow-frontend/package.json` defines `dev`, `build`, `start`, and `lint` scripts.
- `uniflow-frontend/app/page.tsx` is the landing page for the site.

### Frontend architecture

- `app/` contains the main UI pages and routes.
- `components/` contains reusable UI components, layout wrappers, and design primitives.
- `lib/` contains API integration (`api.ts`) and auth utilities (`auth.ts`).

### API client

`uniflow-frontend/lib/api.ts` defines `apiFetch()` and helper wrappers:

- `api.get(path)`
- `api.post(path, body)`
- `api.put(path, body)`
- `api.patch(path, body)`
- `api.delete(path)`

This wrapper:

- sends credentials (`include`)
- sets JSON headers automatically
- throws an `ApiError` for HTTP or payload failures

### Authentication helper

`uniflow-frontend/lib/auth.ts` exposes:

- `fetchCurrentUser()` — calls `/api/auth/me`
- `logout()` — calls `/api/auth/logout`
- `useAuth()` — loads the current user in client components and optionally redirects to `/login`

## Database and Data Model

The backend uses Prisma with a SQLite database in development.

### Core models and relationships

- `User`
  - Contains identity, role, premium status, filiere, niveau, reset token, and blocked state
  - Linked to `MentorProfile`, `MentorApplication`, `Message`, `Review`, `Payment`, `UserNotification`

- `MentorProfile`
  - Stores mentor bio, competences, availability, and links to a `User`

- `MentorApplication`
  - Tracks applications from students who want to become mentors

- `Conversation` and `Message`
  - Store chat participants and individual messages

- `Notification` and `UserNotification`
  - Track announcements and per-user read status

- `Payment`
  - Tracks premium payment attempts and statuses

- `Filiere`
  - Academic programs and department names

- `Schedule` and `Room`
  - Store timetable data and classroom assignments

## Main Interactions and Action Flows

This section describes how the frontend and backend interact during primary user actions.

### 1. User Registration and Login

1. User submits registration form on the frontend.
2. Frontend sends `POST /api/auth/register` with `{ name, email, password, filiere, niveau }`.
3. Backend `auth.controller.register` calls `auth.service.register()`.
4. Service creates the user in the database, hashes the password, sends a welcome email, and returns a JWT token.
5. Backend sets `uniflow_token` as an HTTP-only cookie and returns user data.
6. Frontend stores current user state via `useAuth()`.

Frontend login flow:

1. User submits credentials on `/login`.
2. Frontend sends `POST /api/auth/login`.
3. Backend validates password, checks block status, issues JWT cookie, and returns authenticated user data.

### 2. Authentication Validation

- Frontend uses `fetchCurrentUser()` to call `GET /api/auth/me`.
- Backend authenticates using JWT from cookie or `Authorization` header.
- If the token is valid, middleware attaches `req.user`.
- Protected pages redirect unauthenticated users to `/login`.

### 3. Scheduling and Dashboard

- Dashboard fetches schedules by filiere/niveau from `/api/schedules`.
- It also loads notifications from `/api/notifications`.
- The backend filters schedule entries and classroom availability based on the user’s department and year.

### 4. Mentor Search and Contact

- Students view mentors via `/api/mentors`.
- The backend filters mentors by `filiere`, `niveau`, availability, and rating.
- Contacting a mentor sends `POST /api/mentors/:mentorId/contact`.
- Backend `mentor.controller.contactMentor` creates or finds a `Conversation` and stores an initial `Message`.
- The frontend then navigates to the chat page for the new conversation.

### 5. Mentor Application Workflow

- L3 students request mentor status with `POST /api/mentors/apply`.
- Backend creates a `MentorApplication` record with status `PENDING`.
- Admin reviews applications using `/api/mentors/applications`.
- Admin accepts or rejects via `PUT /api/mentors/applications/:id/accept` or `.../reject`.
- If accepted, the backend creates a `MentorProfile`, marks the student as premium, and updates application status.

### 6. Premium Payments

- Students start payment via `/api/payments/initiate`.
- Backend creates a `Payment` record with `PENDING` status and returns a payment URL.
- In this implementation, a development simulation endpoint exists at `/payments/simulate/:reference`.
- After payment success, backend updates `Payment.status` to `SUCCESS` and sets `user.isPremium = true`.

### 7. Notification Flow

- Admin sends announcements via `/api/admin/notifications`.
- Backend creates `Notification` records and corresponding `UserNotification` entries for target users.
- Premium users may receive email notifications via Nodemailer.
- Students read notifications in the frontend notification center.

### 8. Chat and Real-time Messaging

- Conversations are stored in the `Conversation` model with participant IDs.
- `Message` records link to `Conversation` and a sender `User`.
- The frontend displays chat threads and message history.
- Socket.io is initialized in `uniflow-backend/src/sockets/index.js` to support real-time chat updates.

## Authentication and Authorization

### Roles

- `STUDENT`
- `ADMIN`
- `DELEGUE`

### Access control

- Public routes: registration, login, filieres data.
- Authenticated routes: dashboard, chat, schedules, profile actions.
- Premium routes: mentor search and contact, reviews, premium features.
- Admin-only routes: user management, mentor approvals, notifications, statistics.

### JWT and Cookies

- Tokens are signed with `JWT_SECRET` and expire in 7 days.
- `uniflow_token` is stored in an HTTP-only cookie via `setAuthCookie()`.
- Logout clears the cookie.

## Running the Project

### Prerequisites

Install Node.js and npm before installing project dependencies.

Check your local versions:

```bash
node --version
npm --version
```

On Windows PowerShell, if `npm` is blocked by the execution policy, use `npm.cmd` instead:

```bash
npm.cmd --version
```

### Dependency installation

This repository has two separate Node.js projects, so dependencies must be installed in both folders.

Backend dependencies:

```bash
cd uniflow-backend
npm install
```

Frontend dependencies:

```bash
cd ../uniflow-frontend
npm install
```

If you are using PowerShell and `npm` is blocked, run the same commands with `npm.cmd`:

```bash
cd uniflow-backend
npm.cmd install
cd ../uniflow-frontend
npm.cmd install
```

For a clean install from the lock files, use `npm ci` instead of `npm install`.

### Backend

From `uniflow-backend/`:

```bash
npm install
npm run dev
```

The backend listens on `http://localhost:5000` by default.

### Frontend

From `uniflow-frontend/`:

```bash
npm install
npm run dev
```

The frontend uses `http://localhost:3000` by default.

### Environment variables

The backend relies on environment variables such as:

- `DATABASE_URL` (e.g. `file:./dev.db`)
- `PORT`
- `NODE_ENV`
- `JWT_SECRET`
- `FRONTEND_URL`
- `GMAIL_USER`
- `GMAIL_APP_PASSWORD`
- `FEDAPAY_WEBHOOK_SECRET`

## Important Files and Folders

### Backend

- `server.js` — server start and Socket.io initialization
- `src/app.js` — Express app configuration
- `src/routes/` — route declarations
- `src/controllers/` — request handlers
- `src/services/` — domain logic and Prisma operations
- `src/middlewares/` — auth, errors, webhooks
- `src/utils/` — shared helpers
- `prisma/schema.prisma` — database model definitions

### Frontend

- `app/` — Next.js pages and layouts
- `components/` — reusable UI components
- `lib/api.ts` — API communication helper
- `lib/auth.ts` — authentication state helper

## Deployment Notes

For production, important changes include:

- use a secure `JWT_SECRET`
- enable HTTPS and `secure` cookies
- replace SQLite with a production database such as PostgreSQL
- configure real payment credentials and webhook secrets
- avoid committing secret values in source control
- set `FRONTEND_URL` to the actual deployed frontend domain

## Summary

UniFlow is built as a modular full-stack application with clear separation between backend routes, controller logic, services, and frontend pages. Main actions such as user signup, mentor application, premium payment, and messaging follow a request flow from the React UI to Express endpoints, through Prisma, and back to the user interface.
