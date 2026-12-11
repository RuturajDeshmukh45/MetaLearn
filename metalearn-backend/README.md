# MetaLearn — Full Stack Setup Guide

## Architecture Overview

```
metalearn-backend/   ← Express + PostgreSQL + Sequelize (this folder)
metalearn-frontend/  ← Your existing React + Tailwind frontend
```

---

## Backend Stack
- **Runtime**: Node.js + TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Sequelize (loose-coupling via Repository pattern)
- **Auth**: JWT (Access + Refresh tokens) + bcryptjs
- **Validation**: express-validator
- **Security**: helmet, cors, express-rate-limit

## Backend Architecture

```
src/
├── config/
│   ├── database.js      ← Sequelize CLI config (JS)
│   └── sequelize.ts     ← Sequelize instance (TS)
├── models/              ← Sequelize models (User, Course, Category, etc.)
├── repositories/        ← Data access layer (DB queries isolated here)
├── services/            ← Business logic layer
├── controllers/         ← HTTP handlers (thin layer)
├── middleware/          ← auth, errorHandler, validate
├── routes/              ← Route definitions
├── migrations/          ← DB migrations
├── seeders/             ← Seed data
└── utils/               ← jwt.ts, AppError.ts
```

---

## Quick Start

### 1. Prerequisites
- Node.js 18+
- PostgreSQL 14+ running locally

### 2. Create the Database
```sql
CREATE DATABASE metalearn_db;
```

### 3. Backend Setup
```bash
cd metalearn-backend

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env — set DB_USER, DB_PASSWORD, JWT_SECRET, JWT_REFRESH_SECRET

# Run migrations
npm run migrate

# Seed initial data (categories, sample courses, demo users)
npm run seed

# Start dev server
npm run dev
```

Backend will run at: **http://localhost:5000**

Health check: `GET http://localhost:5000/health`

### 4. Frontend Setup
```bash
cd metalearn-frontend   # your existing frontend folder

# Create .env
echo "VITE_API_URL=http://localhost:5000/api" > .env

# Install dependencies (if not already)
npm install

# Start dev server
npm run dev
```

Frontend will run at: **http://localhost:5173**

---

## Demo Accounts (after seeding)

| Role       | Email                    | Password     |
|------------|--------------------------|--------------|
| Student    | student@metalearn.com    | password123  |
| Instructor | angela@metalearn.com     | password123  |
| Instructor | kirill@metalearn.com     | password123  |

---

## API Reference

### Auth
| Method | Endpoint             | Description         |
|--------|----------------------|---------------------|
| POST   | /api/auth/register   | Register new user   |
| POST   | /api/auth/login      | Login               |
| POST   | /api/auth/refresh    | Refresh access token|
| POST   | /api/auth/logout     | Logout              |
| GET    | /api/auth/me         | Get current user    |

### Courses
| Method | Endpoint                        | Auth         |
|--------|---------------------------------|--------------|
| GET    | /api/courses                    | Public       |
| GET    | /api/courses/featured           | Public       |
| GET    | /api/courses/:id                | Public       |
| POST   | /api/courses                    | Instructor   |
| PUT    | /api/courses/:id                | Instructor   |
| DELETE | /api/courses/:id                | Instructor   |
| PATCH  | /api/courses/:id/publish        | Instructor   |
| POST   | /api/courses/:courseId/enroll   | User         |
| PATCH  | /api/courses/:courseId/progress | User         |
| GET    | /api/courses/:courseId/reviews  | Public       |
| POST   | /api/courses/:courseId/reviews  | User         |

### Instructor
| Method | Endpoint                  | Auth       |
|--------|---------------------------|------------|
| GET    | /api/instructor/courses   | Instructor |
| GET    | /api/instructor/stats     | Instructor |
| GET    | /api/instructor/students  | Instructor |

### Users
| Method | Endpoint                 | Auth       |
|--------|--------------------------|------------|
| GET    | /api/users/instructors   | Public     |
| GET    | /api/users/profile       | Auth       |
| PUT    | /api/users/profile       | Auth       |
| PUT    | /api/users/change-password | Auth     |

### Enrollments
| Method | Endpoint              | Auth  |
|--------|-----------------------|-------|
| GET    | /api/enrollments/my   | User  |

### Categories
| Method | Endpoint            | Auth   |
|--------|---------------------|--------|
| GET    | /api/categories     | Public |
| GET    | /api/categories/:id | Public |

---

## Frontend Changes

The following new files were added/updated to the frontend:

### New files
- `src/app/lib/api.ts` — API client with auto token refresh
- `src/app/context/AuthContext.tsx` — Auth state management
- `src/app/components/AuthModal.tsx` — Login/Register modal
- `.env.example` — Environment variables

### Updated files
- `src/app/App.tsx` — Wrapped with `<AuthProvider>`
- `src/app/components/Layout.tsx` — Real auth nav (login/logout/user menu)
- `src/app/components/InstructorLayout.tsx` — Auth guard (instructor-only)
- `src/app/pages/HomePage.tsx` — Real featured courses + role-aware hero
- `src/app/pages/CoursesPage.tsx` — Real courses with API filters + pagination
- `src/app/pages/MyLearningPage.tsx` — Real enrolled courses
- `src/app/pages/InstructorDashboard.tsx` — Real stats + courses
- `src/app/pages/InstructorStudents.tsx` — Real student data

---

## Role-Based Flow

### Student (role: "user")
- Sees normal nav: Home, Courses, My Learning, Instructors, About
- Can enroll in courses
- Can review courses they're enrolled in
- Can track progress in My Learning
- Cannot access /instructor/* routes

### Instructor (role: "instructor")
- Sees extra "Dashboard" link in nav
- Can access /instructor/* routes
- Can create/edit/publish/delete their own courses
- Can view their students and analytics
- Still sees regular course catalog as a learner

---

## Production Notes

1. Set `NODE_ENV=production` in your .env
2. Use `npm run migrate` (not `sync`) for schema changes
3. Set strong `JWT_SECRET` and `JWT_REFRESH_SECRET`
4. Use HTTPS and set `FRONTEND_URL` to your actual domain
5. Consider connection pooling adjustments in `sequelize.ts`
