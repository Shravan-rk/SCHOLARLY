# Karnataka Scholarship & Government Scheme Checker

A full-stack demo application for discovering scholarships and government schemes, checking likely eligibility, preparing document checklists, comparing opportunities, and tracking application progress.

> This is not an official government website. All bundled records are demonstration data, marked unverified, and link to official portals for current rules and applications.

## Completed checklist

- Reorganized the project into `frontend/`, `backend/`, `database/`, `scripts/`, and `docs/`.
- Rebranded the interface around Karnataka scholarships and government schemes.
- Added English/Kannada navigation, labels, and status guidance.
- Expanded catalog fields, categories, education levels, criteria metadata, and seed data.
- Added exact status labels: likely eligible, verify details, and not matching.
- Added profile fields for occupation, student/farmer status, residence, and disability.
- Added document checklists with account sync for logged-in users and local fallback for guests.
- Added application tracking, reminders, saved items, and recently viewed items.
- Added side-by-side comparison backed by a server-side catalogue endpoint.
- Added a professional desktop sidebar and print-friendly detail pages.
- Added JWT auth with student/admin roles and protected routes.
- Added SQLite schema, migrations, seed data, indexes, and a force-reseed command.
- Added Express controllers, services, models, middleware, routes, validation, and error handling.
- Added root-level dev orchestration with clear startup URLs and failure output.
- Added automated Node tests for eligibility logic and serialization.

## Final folder structure

```text
scholarly/
├── backend/
│   ├── config/database.js
│   ├── controllers/
│   │   ├── activityController.js
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── compareController.js
│   │   ├── documentController.js
│   │   ├── eligibilityController.js
│   │   ├── profileController.js
│   │   ├── scholarshipController.js
│   │   ├── schemeController.js
│   │   └── statsController.js
│   ├── middleware/index.js
│   ├── models/
│   │   ├── profileModel.js
│   │   └── serializers.js
│   ├── routes/
│   │   ├── activity.js
│   │   ├── admin.js
│   │   ├── auth.js
│   │   ├── compare.js
│   │   ├── documents.js
│   │   ├── eligibility.js
│   │   ├── profile.js
│   │   ├── scholarships.js
│   │   ├── schemes.js
│   │   └── stats.js
│   ├── services/
│   │   ├── authService.js
│   │   ├── eligibilityService.js
│   │   └── seedService.js
│   ├── tests/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── database/
│   ├── data/                    # Generated SQLite files, gitignored
│   ├── migrations/
│   │   └── 001_tracking_and_documents.sql
│   ├── schema/schema.sql
│   └── seed/karnataka.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── docs/
├── scripts/dev.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, React Router, Tailwind CSS, Framer Motion, Recharts, Lucide, jsPDF |
| Backend | Node.js, Express, JWT, bcryptjs, CORS, dotenv |
| Database | SQLite through built-in `node:sqlite` |
| Tooling | npm, PostCSS, Autoprefixer, Node test runner |

No external database server is required.

## Requirements

- Node.js 22.5+ with `node:sqlite` available; verified on Node 26.
- npm 10+; verified on npm 11.

## Commands

Run all commands from the project root.

| Command | Purpose |
| --- | --- |
| `npm run install:all` | Install root, backend, and frontend dependencies |
| `npm run dev` | Start backend and frontend with startup URLs and failure messages |
| `npm run dev:lan` | Start dev mode with Vite exposed on `0.0.0.0` |
| `npm run dev:server` | Start only the API with file watching |
| `npm run dev:client` | Start only the Vite dev server |
| `npm run build` | Build the frontend for production |
| `npm start` | Start Express and serve `frontend/dist` |
| `npm run seed` | Force-reseed the SQLite database |
| `npm test` | Run backend unit tests |

On Windows PowerShell, use `npm.cmd` if script execution is disabled.

## Local URLs

- Frontend: `http://localhost:5173`
- API base: `http://localhost:5000/api`
- Health check: `http://localhost:5000/api/health`
- Production frontend served by Express: `http://localhost:5000`

## Configuration

Copy `.env.example` to `.env` at the project root, or `backend/.env.example` to `backend/.env`.

```env
PORT=5000
JWT_SECRET=change-this-to-a-long-random-secret
CLIENT_ORIGIN=http://localhost:5173
```

The root dev orchestrator passes root `.env` values to both services. Change `JWT_SECRET` before any deployment.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Student | `student@scholarly.in` | `Student@123` |
| Admin | `admin@scholarly.in` | `Admin@123` |

## Database

SQLite database file: `database/data/scholarly.db`.

Tables:

| Table | Purpose |
| --- | --- |
| `users` | Accounts, roles, and auth credentials |
| `student_profiles` | Student eligibility profiles |
| `scholarships` | Scholarship catalogue |
| `government_schemes` | Government scheme catalogue |
| `eligibility_criteria` | Rule rows for scholarships and schemes |
| `saved_scholarships` | Bookmarked scholarships |
| `saved_schemes` | Bookmarked schemes |
| `application_reminders` | Reminders created from detail pages |
| `application_tracking` | Manual application tracking entries |
| `document_checklists` | Per-user document checklist state |
| `eligibility_checks` | Saved eligibility runs and summaries |
| `recently_viewed` | Recently viewed catalogue items |

The schema is mirrored in `database/schema/schema.sql`, with incremental changes in `database/migrations/`. `database/seed/karnataka.js` exposes the single Karnataka demo dataset used by `backend/services/seedService.js`.

## API endpoints

Base URL: `http://localhost:5000/api`.

### Public and catalog

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/health` | API health status |
| `GET` | `/stats/public` | Homepage counts |
| `GET` | `/scholarships` | List, search, filter, sort, and limit scholarships |
| `GET` | `/scholarships/:id` | Scholarship details, criteria, and saved state |
| `GET` | `/schemes` | List, search, filter, and limit government schemes |
| `GET` | `/schemes/:id` | Scheme details, criteria, and saved state |
| `POST` | `/compare` | Compare selected catalogue items from server data |
| `GET` | `/compare?items=scholarship:1,scheme:2` | Compare via query string |
| `POST` | `/eligibility/check` | Run eligibility matching |

### Authentication and profile

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/auth/register` | Register a student |
| `POST` | `/auth/login` | Log in and receive a JWT |
| `POST` | `/auth/forgot-password` | Demo password reset notice |
| `GET` | `/auth/me` | Current user |
| `GET` | `/profile` | Current profile |
| `PUT` | `/profile` | Save current profile |

### Authenticated activity

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/saved` | Saved scholarships and schemes |
| `POST` | `/saved/scholarship/:id` | Toggle a saved scholarship |
| `POST` | `/saved/scheme/:id` | Toggle a saved scheme |
| `GET` | `/reminders` | List reminders |
| `POST` | `/reminders` | Create a reminder |
| `PATCH` | `/reminders/:id` | Update reminder status |
| `DELETE` | `/reminders/:id` | Delete a reminder |
| `GET` | `/tracker` | List manual tracking entries |
| `POST` | `/tracker` | Create a tracking entry |
| `PUT` | `/tracker/:id` | Update a tracking entry |
| `DELETE` | `/tracker/:id` | Delete a tracking entry |
| `GET` | `/documents` | List all document checklist groups |
| `GET` | `/documents/:type/:id` | List one document checklist |
| `PUT` | `/documents/:type/:id` | Replace one document checklist |
| `POST` | `/documents/:type/:id/toggle` | Toggle one document item |
| `DELETE` | `/documents/:type/:id/:key` | Remove one document item |
| `GET` | `/recently-viewed` | Recently viewed items |
| `GET` | `/dashboard` | Dashboard summary |
| `GET` | `/eligibility/latest` | Latest saved eligibility run |

### Admin

All admin routes require an `admin` JWT.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/admin/stats` | Platform totals and charts |
| `POST` | `/admin/scholarships` | Create scholarship |
| `PUT` | `/admin/scholarships/:id` | Update scholarship |
| `DELETE` | `/admin/scholarships/:id` | Delete scholarship |
| `POST` | `/admin/schemes` | Create scheme |
| `PUT` | `/admin/schemes/:id` | Update scheme |
| `DELETE` | `/admin/schemes/:id` | Delete scheme |
| `GET` | `/admin/criteria/:type/:id` | Read criteria |
| `GET` | `/admin/users` | List users |
| `PATCH` | `/admin/users/:id/role` | Change user role |
| `DELETE` | `/admin/users/:id` | Delete user |

## Application routes

`/`, `/login`, `/register`, `/forgot-password`, `/eligibility`, `/results`, `/scholarships`, `/scholarships/:id`, `/schemes`, `/schemes/:id`, `/dashboard`, `/profile`, `/saved`, `/tracker`, `/compare`, `/help`, `/admin`, and `*`.

## Eligibility logic

Each criterion has a field, operator, expected value, human-readable label, and required flag.

- Any failed required criterion produces `not_eligible`.
- Missing required values or optional issues produce `potentially_eligible`.
- All required and optional criteria passing produces `eligible`.
- Every result includes reasons and a next-step label.

This is a transparent preliminary matcher, not an official approval.

## Verification

Run:

```bash
npm test
npm run build
npm run dev
```

Then open `http://localhost:5173`, confirm `http://localhost:5000/api/health` returns `{"status":"ok","service":"scholarly-api"}`, register or log in with a demo account, run an eligibility check, save an item, add a tracker entry, tick a document, and compare two catalogue items.

## Limitations

- Scheme data is curated demo data and must be verified on official portals.
- No live government API, application submission, payment, email, or SMS integration is included.
- Forgot-password is a local demo notice only.
- Deadlines in seed data are intentionally null where official schedules vary.
- Demo credentials and the default JWT secret must be replaced before deployment.
- Guest comparison and document checklists use browser storage; account-backed data syncs to SQLite.
