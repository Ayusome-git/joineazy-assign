# Joineazy Assign

## Overview

**Joineazy Assign** is a responsive, frontend-only **Assignment & Review Dashboard** built with React, TypeScript, and Tailwind CSS. It supports two distinct roles—**Student** and **Admin / Professor**—with strict role-based data isolation, a two-step submission confirmation flow, real-time completion analytics, search/filter/sort controls, dark mode, and persistent `localStorage` state.

## Live Demo

- **Live App:** https://joineazy-assign-omega.vercel.app/

## Demo Video

- **Walkthrough Video:** https://drive.google.com/file/d/18JKE3qlJCFMkh9zWQWlJ2BTbG_YgBif1/view?usp=drivesdk

## Features

### Student Features
- **Strict Student Isolation:** Students only see assignments targeted to them (either All Students or specifically selected).
- **Overview & Progress Tracking:** Displays total, submitted, pending, and overdue counts alongside an overall progress bar (`X of Y assignments submitted`).
- **Two-Step Submission Confirmation:** Clicking **"Yes, I have submitted"** opens an accessible confirmation dialog; status only updates to **Submitted** (with a timestamp) after final confirmation.
- **In-App Mock Submission:** Students can also submit directly via **"Submit here"** with a mock file attachment (filename saved locally), optional submission URL, and/or note—complete with its own two-step confirmation step.
- **Edit & Unsubmit Before Due Date:** Submitted assignments that are still within their due date can be edited or unsubmitted (with confirmation). Past-due submissions are locked as **Completed**.
- **External Drive Links:** Opens submission links safely in a new tab (`rel="noopener noreferrer"`) without prematurely marking the assignment submitted.
- **Overdue Indicators:** Automatically highlights unsubmitted assignments past their due date as **Overdue** (submitted work is never marked overdue).

### Admin / Professor Features
- **Strict Creator Isolation:** Professors only see and manage assignments they created (`createdBy`).
- **Create & Edit Assignments:** Modal form with inline validation for title, description, due date, Drive URL, and audience targeting (**All Students** or **Selected Students**).
- **Register Students:** Add new student accounts directly from the Login screen or Admin dashboard (persisted in `localStorage` and automatically included in future **All Students** assignments).
- **Safe Reassignment:** Editing assigned students preserves valid existing submissions for retained students, removes stale records for unassigned students, and initializes newly added students as `not-submitted`.
- **Delete with Confirmation:** Removes the assignment and cleans up all associated submission records.
- **Submission Review & Preview:** Click an assignment title or **View submissions** to inspect every assigned student's status, timestamp, and submitted details (filename, URL, note), with a downloadable `.txt` mock receipt.

### Bonus Features
- **Role-Protected Routing:** Separate `/login`, `/student`, and `/admin` routes with React Router and automatic role-based redirects, plus `vercel.json` SPA rewrites.
- **Search, Filter & Sort:** Search by title or description, filter by status/completion **and** relative due date (`All due dates`, `Past due`, `Due in 7 days`, `Due later`), and sort by due date, title, or completion percentage.
- **Dark Mode:** Class-based light/dark theme toggle persisted in `localStorage`.
- **Loading, Error & Empty States:** Simulated async service delays (~240ms) with skeleton loaders, error banners with retry, toast notifications, and an application-level `ErrorBoundary`.
- **Accessibility:** Semantic HTML, keyboard-accessible modals (`Escape` to close), `aria-label`s, `aria-invalid` form states, and icons paired with status labels.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Routing:** React Router DOM
- **Build Tool:** Vite
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **Testing:** Vitest + React Testing Library + jsdom

## Getting Started

```bash
git clone https://github.com/Ayusome-git/joineazy-assign
cd joineazy-assign
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## Seeded Accounts

Authentication is mocked on the frontend for evaluation—no password is required. Pick a role tab (**Student** or **Professor**) and select any seeded account:

### Professors (Admin)
| Name | Email | ID |
| --- | --- | --- |
| Professor A | `prof.a@joineazy.edu` | `admin-1` |
| Professor B | `prof.b@joineazy.edu` | `admin-2` |

### Students
| Name | Email | ID |
| --- | --- | --- |
| Aarav Sharma | `aarav.sharma@joineazy.edu` | `student-1` |
| Ananya Singh | `ananya.singh@joineazy.edu` | `student-2` |
| Rohan Verma | `rohan.verma@joineazy.edu` | `student-3` |
| Priya Das | `priya.das@joineazy.edu` | `student-4` |
| Neha Gupta | `neha.gupta@joineazy.edu` | `student-5` |

## Folder Structure

```text
joineazy-assign/
├── src/
│   ├── components/
│   │   ├── assignments/  # StudentAssignmentCard, AdminAssignmentCard, AssignmentFormModal, StudentStatusListModal, FilterControls
│   │   ├── common/       # ConfirmDialog, EmptyState, ErrorBoundary, LoadingState, ProgressBar, SearchInput, StatusBadge, ThemeToggle, Toast
│   │   └── layout/       # AppLayout (responsive sidebar, mobile drawer, header)
│   ├── context/
│   │   └── AppContext.tsx
│   ├── data/
│   │   └── seedData.ts
│   ├── pages/
│   │   ├── LoginPage.tsx
│   │   ├── StudentDashboard.tsx
│   │   └── AdminDashboard.tsx
│   ├── services/
│   │   └── storage.ts
│   ├── test/
│   │   └── setup.ts
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── assignmentUtils.ts
│   │   └── dateUtils.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── vitest.config.ts
└── package.json
```

## Component Architecture

- **`AppProvider` (`src/context/AppContext.tsx`):** Centralizes user session, assignments, submissions, theme, loading/mutation flags, errors, and toast notifications.
- **`LoginPage`:** Role-tabbed account selector for switching between Student and Professor personas.
- **`AppLayout`:** Responsive shell with a fixed desktop sidebar, collapsible mobile drawer, sticky header, and global error/toast feedback.
- **`StudentDashboard` & `StudentAssignmentCard`:** Filtered view of student-assigned work, progress bar, and two-step submission `ConfirmDialog`.
- **`AdminDashboard` & `AdminAssignmentCard`:** Creator-isolated view with aggregate stats, `AssignmentFormModal` (create/edit), `ConfirmDialog` (delete), and `StudentStatusListModal` (per-student review).

## Data Persistence

All state is persisted locally in the browser via `src/services/storage.ts`:
- `joineazy_assign_data_v1`: Assignments and submissions. Seeded once on first load; corrupted or missing data gracefully falls back to initial seed data.
- `joineazy_assign_users_v1`: Seeded professors/students plus any newly registered students.
- `joineazy_assign_user_v1`: Active user ID so page refreshes preserve the session.
- `joineazy_assign_theme_v1`: Light/dark theme preference.

Service functions (`fetchAppData`, `createAssignmentApi`, `updateAssignmentApi`, `deleteAssignmentApi`, `submitAssignmentApi`) simulate asynchronous network latency (~240ms) so loading skeletons and mutation states behave realistically.

## Key Design Decisions

1. **Separated `Assignment` and `Submission` Models:** Keeping submissions in a normalized list keyed by `(assignmentId, studentId)` rather than nesting them inside `Assignment` makes partial updates, audience reassignment, and deletion cleanup straightforward.
2. **Local Date Parsing (`parseLocalDate`):** Dates are stored as `YYYY-MM-DD` and parsed explicitly into local `Date(year, month - 1, day)` instances to prevent UTC-to-local timezone shifts when checking overdue status.
3. **Pure Business Logic Utilities:** Isolation filters, overdue checks, and progress calculations live in `src/utils/` so they can be unit-tested independently of React components.

## Testing

Run the Vitest suite:

```bash
npm test
```

Tests cover overdue logic, student/admin data isolation, progress calculations, and the two-step student submission confirmation flow.

## Build

```bash
npm run build
```

## Deployment

This project is a static Vite SPA and requires **zero environment variables**. Deploy directly to **Vercel**:
1. Push the repository to GitHub.
2. Import the repository in Vercel (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. Deploy.

## Future Improvements

- Real backend API & JWT/OAuth authentication.
- File upload integration directly with Google Drive API.
- Email/push reminders for upcoming or overdue deadlines.
- CSV export of student submission reports for professors.
