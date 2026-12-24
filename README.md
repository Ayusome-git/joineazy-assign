# Joineazy Assign

## Overview

**Joineazy Assign** is a full-stack **Student, Group & Assignment Management Dashboard** upgraded from the Round 1 frontend prototype into a real multi-user web application with **JWT authentication**, **role-based access control**, **course management**, **individual & group assignment workflows**, and **PostgreSQL persistence via Prisma ORM**.

## Live Demo

- **Frontend (Vercel):** https://joineazy-assign-omega.vercel.app

## Video Demonstration

- **Demo Video (3–5 min):** https://drive.google.com/file/d/10YRmMd-Kj-WERbvvkmp9wiuuK73qdAj_/view?usp=drive_link

## Screenshots

### Authentication
| Login | Register |
| --- | --- |
| ![Login page](./docs/screenshots/01-login.png) | ![Register page](./docs/screenshots/02-register.png) |

### Student Flow
| My Courses | Group Panel & Filters |
| --- | --- |
| ![Student courses](./docs/screenshots/03-student-courses.png) | ![Student group panel](./docs/screenshots/04-student-group-panel.png) |

| Individual & Group Assignments | Group Acknowledgement Confirmation |
| --- | --- |
| ![Student assignments](./docs/screenshots/05-student-assignments.png) | ![Confirm group submission](./docs/screenshots/06-student-group-confirm.png) |

### Professor Flow
| My Courses (Create / Edit / Delete) | Course Assignments & Progress |
| --- | --- |
| ![Professor courses](./docs/screenshots/07-professor-courses.png) | ![Professor assignments](./docs/screenshots/08-professor-assignments.png) |

| Manage Students (Search & Bulk Enroll) | Create Assignment Modal |
| --- | --- |
| ![Manage students modal](./docs/screenshots/09-professor-manage-students.png) | ![Create assignment modal](./docs/screenshots/10-professor-create-assignment.png) |

## Round 2 Features

- **Real Authentication & RBAC:** Registration & login with `bcryptjs` password hashing, signed JWT sessions (`Authorization: Bearer <token>`), `/api/auth/me` verification on refresh, and protected routes (`/login`, `/register`, `/professor`, `/student`).
- **Course Management:** Professors see only courses they teach; students see only courses they are enrolled in—enforced on the backend.
- **Individual & Group Assignments:** Full assignment CRUD with **exact date & time deadlines** (`DateTime`), OneDrive links, and `INDIVIDUAL` / `GROUP` submission types.
- **Course-Specific Groups:** Students can create a group (becoming leader) or join an existing group—enforced to **one group per student per course** at both API and PostgreSQL schema levels.
- **Two-Step Acknowledgements:**
  - *Individual:* Students confirm submission (`Yes, I have submitted` → `Confirm acknowledgement`), recording timestamp in PostgreSQL.
  - *Group:* Only the **Group Leader** can acknowledge (`Yes, our group has submitted`), and every member immediately sees `Acknowledged by <Leader> on <date/time>`.
  - *No group:* Displays the required prompt with a **Create or Join Group** button.
- **Professor Tracking & Drill-Down:** Individual progress counts enrolled students (`submitted / enrolled`); Group progress counts groups (`submitted groups / total groups`). Clicking **View submissions** opens a responsive tracking drill-down.


## Tech Stack

### Frontend (`/frontend`)
- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- React Router DOM
- Axios (with JWT request interceptor & 401 handler)
- Lucide React
- Vitest + React Testing Library

### Backend (`/backend`)
- Node.js + Express.js + TypeScript
- Prisma ORM
- PostgreSQL
- `jsonwebtoken` (JWT) + `bcryptjs`
- Zod request validation
- CORS + `dotenv`

## Architecture

```text
Frontend (/frontend — React + Vite + Axios)
              │
              │  REST API (Authorization: Bearer <jwt>)
              ▼
Backend (/backend — Express + TypeScript + RBAC Middleware)
              │
              │  Prisma ORM
              ▼
PostgreSQL Database
```

```mermaid
flowchart TD
  Start(["User opens Joineazy Assign"]) --> AuthCheck{"Has valid JWT?"}
  AuthCheck -- No --> Auth["Login or Register<br/>(pick Student / Professor)"]
  Auth --> RoleCheck{"User role?"}
  AuthCheck -- Yes --> RoleCheck

  subgraph Professor["Professor Flow (/professor)"]
    direction TB
    PCourses["My Courses<br/>(Create / Edit / Delete)"] --> POpen["Open a Course"]
    POpen --> PEnroll["Manage Students<br/>(Search / Bulk Enroll / Remove)"]
    POpen --> PAssign["Create / Edit / Delete<br/>Individual or Group Assignment"]
    PAssign --> PTrack["View Submissions<br/>(Progress Bar & Drill-Down)"]
  end

  subgraph Student["Student Flow (/student)"]
    direction TB
    SCourses["My Enrolled Courses"] --> SOpen["Open a Course"]
    SOpen --> SType{"Assignment type?"}
    SType -- Individual --> SInd["Open OneDrive Link →<br/>Yes, I have submitted → Confirm"]
    SType -- Group --> SGrpCheck{"In a course group?"}
    SGrpCheck -- No --> SGrpJoin["Create or Join a Group"]
    SGrpJoin --> SLeaderCheck{"Group leader?"}
    SGrpCheck -- Yes --> SLeaderCheck
    SLeaderCheck -- Yes --> SGrpAck["Yes, our group has submitted → Confirm<br/>(applies to all members)"]
    SLeaderCheck -- No --> SWait["Waiting for leader<br/>(sees acknowledgement once done)"]
  end

  RoleCheck -- PROFESSOR --> PCourses
  RoleCheck -- STUDENT --> SCourses
```

## Folder Structure

```text
joineazy-assign/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── assignments/  # CourseAssignmentFormModal, TrackingModal
│   │   │   ├── common/       # ConfirmDialog, EmptyState, ErrorBoundary, LoadingState, ProgressBar, SearchInput, StatusBadge, ThemeToggle, Toast
│   │   │   ├── courses/      # CourseCard
│   │   │   ├── groups/       # CourseGroupPanel
│   │   │   └── layout/       # AppLayout
│   │   ├── context/          # AuthContext, UIContext
│   │   ├── hooks/            # useAuth, useUI
│   │   ├── pages/            # LoginPage, RegisterPage, ProfessorCoursesPage, ProfessorCourseAssignmentsPage, StudentCoursesPage, StudentCourseAssignmentsPage
│   │   ├── routes/           # ProtectedRoute, RoleRoute
│   │   ├── services/         # api.ts, auth.service.ts, course.service.ts, assignment.service.ts, group.service.ts
│   │   ├── types/
│   │   └── utils/            # dateUtils.ts (+ tests)
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── config/           # env.ts, prisma.ts
│   │   ├── controllers/      # auth, course, assignment, acknowledgement, group
│   │   ├── middleware/       # auth, role, error
│   │   ├── routes/           # auth, course, assignment, group
│   │   ├── services/         # auth, course, assignment, group
│   │   ├── types/
│   │   ├── utils/            # jwt.ts, asyncHandler.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env.example
│   ├── tsconfig.json
│   └── package.json
├── .gitignore
└── README.md
```

## Environment Variables

### Backend (`backend/.env`)
```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/joineazy_assign?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
PORT=3000
FRONTEND_URL="http://localhost:5173"
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:3000/api
```

Never commit `.env` files. Only `.env.example` templates are tracked in Git.

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # then set your DATABASE_URL and JWT_SECRET
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env   # verify VITE_API_URL points to your backend
npm run dev
```

### Production Builds & Checks
```bash
cd backend && npm run build
cd ../frontend && npm run lint && npm test && npm run build
```

## Demo Accounts

All seeded accounts share the demo password: **`Password@123`** (stored as bcrypt hashes in PostgreSQL).

| Role | Name | Email |
| --- | --- | --- |
| Professor | Dr. Arvind Mehta | `professor1@joineazy.demo` |
| Professor | Prof. Sunita Rao | `professor2@joineazy.demo` |
| Student | Aarav Sharma | `student1@joineazy.demo` |
| Student | Ananya Singh | `student2@joineazy.demo` |
| Student | Rohan Verma | `student3@joineazy.demo` |
| Student | Priya Das | `student4@joineazy.demo` |
| Student | Neha Gupta | `student5@joineazy.demo` |

## Database Design

- **`User`** — Accounts with `Role` (`STUDENT` | `PROFESSOR`) and hashed `passwordHash`.
- **`Course`** — Taught by a single `professorId`; linked to enrollments, assignments, and groups.
- **`Enrollment`** — Join table (`@@unique([studentId, courseId])`) controlling student course visibility.
- **`Assignment`** — Belongs to a course and creator, with `DateTime` `deadline`, `oneDriveLink`, and `SubmissionType` (`INDIVIDUAL` | `GROUP`).
- **`Group` & `GroupMember`** — Course-scoped groups with `leaderId`; `@@unique([courseId, studentId])` on `GroupMember` guarantees one group per student per course.
- **`AssignmentAcknowledgement`** — Individual acknowledgements (`@@unique([assignmentId, studentId])`).
- **`GroupAssignmentAcknowledgement`** — Group acknowledgements (`@@unique([assignmentId, groupId])`), creatable only by the group leader.

## Security

- **Password hashing:** `bcryptjs` with salt rounds `10`; plain-text passwords are never stored or returned.
- **JWT authentication:** Minimal payload `{ userId, role }` verified via `authenticate` middleware.
- **Server-side RBAC & ownership:** Every protected endpoint checks role (`requireRole`), course ownership (`professorId === userId`), enrollment (`Enrollment` lookup), and group leadership (`leaderId === userId`).

## Deployment

- **Frontend (Vercel):** Set Root Directory to `frontend`, Framework Preset **Vite**, Build Command `npm run build`, Output Directory `dist`, and environment variable `VITE_API_URL` pointing to your deployed backend `/api`.
- **Backend (Render):** Set Root Directory to `backend`, Build Command `npm install && npx prisma generate && npm run build`, Start Command `npx prisma migrate deploy && npm start`, and configure `DATABASE_URL`, `JWT_SECRET`, and `FRONTEND_URL`.

## Future Improvements

- Refresh token rotation & HTTP-only cookie sessions
- Email verification and password reset flow
- Professor course creation & enrollment management UI
- Group invitations / leader transfer controls
- Direct OneDrive API integration for automated file verification
