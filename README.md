# SCHOLARLY

**Smart Scholarship & Government Scheme Eligibility Checker**

SCHOLARLY is a full-stack web application that helps students discover scholarships and government welfare schemes they may be eligible for. It combines a profile-based eligibility engine, curated scheme explorers, personal dashboards, saved items, reminders, admin management, and PDF result exports in a responsive, premium interface.

> **Important:** The scheme and scholarship records bundled with this project are demo data for product evaluation. They are marked **Unverified** and link to official government portals. Always confirm eligibility, amounts, documents, and deadlines on the official source before applying.

---

## Features

- **Eligibility checker** — multi-step form with income, category, education, state, occupation, residence, disability, and academic score inputs.
- **Rule-based matching** — required and optional criteria are evaluated per scheme, producing `Eligible`, `Potentially Eligible`, or `Not Eligible` results with reasons.
- **Scholarship and scheme explorers** — search, filter by category/state/level/scope, sort, and bookmark.
- **Detail pages** — benefits, documents, eligibility criteria, application steps, official links, and reminders.
- **Student dashboard** — profile completion, eligibility breakdown charts, saved items, reminders, recently viewed items.
- **Authentication** — JWT-based registration and login, student/admin roles, protected routes.
- **Admin console** — create, edit, and delete scholarships/schemes, manage criteria, view platform stats, change user roles, and remove users.
- **PDF export** — download eligibility results with jsPDF.
- **Bilingual UI** — English and Kannada labels.
- **Premium UI** — Tailwind CSS, glassmorphism, gradients, motion, charts, and mobile navigation.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, React Router, Tailwind CSS, Framer Motion, Recharts, Lucide, jsPDF |
| Backend | Node.js, Express, `node:sqlite`, JWT, bcryptjs |
| Database | SQLite (built into Node.js) |
| Tooling | npm, concurrently, PostCSS, Autoprefixer |

`node:sqlite` is built into modern Node.js, so no external database server is required.

---

## Requirements

- **Node.js 22.5+** (tested with Node 26). `node:sqlite` must be available.
- **npm 10+**
- Windows, macOS, or Linux

Check your versions:

```bash
node --version
npm --version
```

---

## Quick Start

### 1. Install dependencies

From the project root:

```bash
npm install
npm run install:all
```

On Windows PowerShell, if `npm` is blocked by the execution policy, use `npm.cmd`:

```powershell
npm.cmd install
npm.cmd run install:all
```

### 2. Configure the server (optional)

The API works with defaults. To customize, copy the example file:

```bash
copy server\.env.example server\.env
```

```env
PORT=5000
JWT_SECRET=change-this-to-a-long-random-secret
CLIENT_ORIGIN=http://localhost:5173
```

For any non-local deployment, set a strong `JWT_SECRET`.

### 3. Run in development

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- API: `http://localhost:5000`

The database is created and seeded automatically on first server start.

### 4. Build and run production

```bash
npm run build
npm start
```

The Express server serves the built frontend from `client/dist` at `http://localhost:5000`.

### Reset demo data

```bash
npm run seed
```

This force-reseeds scholarships, schemes, users, saved items, and reminders.

---

## Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| Student | `student@scholarly.in` | `Student@123` |
| Admin | `admin@scholarly.in` | `Admin@123` |

Forgot-password is a local demo stub and does not send email. Change these credentials before any public deployment.

---

## Available Scripts

Run from the project root:

| Script | Description |
| --- | --- |
| `npm run install:all` | Install server and client dependencies |
| `npm run dev` | Run API and Vite dev server together |
| `npm run dev:lan` | Run both servers with Vite exposed on `0.0.0.0` |
| `npm run dev:server` | Run only the API with file watching |
| `npm run dev:client` | Run only the Vite dev server |
| `npm run build` | Build the frontend for production |
| `npm start` | Start the Express server and serve `client/dist` |
| `npm run seed` | Force-reseed the SQLite database |

PowerShell users can replace `npm` with `npm.cmd` if script execution is disabled.

---

## Project Structure

```text
scholarly/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/      # Shell, cards, UI primitives, forms
│   │   ├── context/         # Auth and toast providers
│   │   ├── lib/             # API client, i18n, constants
│   │   ├── pages/           # All application routes
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/
│   ├── data/                # SQLite database (generated, gitignored)
│   ├── src/
│   │   ├── routes/          # Auth, profile, schemes, eligibility, admin, activity
│   │   ├── auth.js
│   │   ├── db.js
│   │   ├── eligibility.js
│   │   ├── middleware.js
│   │   ├── seed.js
│   │   └── index.js
│   └── .env.example
├── package.json
└── README.md
```

---

## Application Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Landing page |
| `/login`, `/register`, `/forgot-password` | Public | Authentication |
| `/eligibility` | Public | Eligibility form |
| `/results` | Public | Latest result summary and PDF export |
| `/scholarships`, `/scholarships/:id` | Public | Scholarship explorer and details |
| `/schemes`, `/schemes/:id` | Public | Scheme explorer and details |
| `/dashboard` | Student | Personal dashboard |
| `/profile` | Student | Profile editor |
| `/saved` | Student | Saved items and reminders |
| `/admin` | Admin | Admin console |
| `*` | Public | Not found |

---

## API Overview

Base URL: `http://localhost:5000/api`

### Auth and profile

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/auth/register` | Register a student |
| `POST` | `/auth/login` | Log in and receive a JWT |
| `POST` | `/auth/forgot-password` | Demo reset stub |
| `GET` | `/auth/me` | Current authenticated user |
| `GET` | `/profile` | Get current student profile |
| `PUT` | `/profile` | Update current student profile |

### Catalog and eligibility

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/scholarships` | List/filter scholarships |
| `GET` | `/scholarships/:id` | Scholarship details and criteria |
| `GET` | `/schemes` | List/filter government schemes |
| `GET` | `/schemes/:id` | Scheme details and criteria |
| `POST` | `/eligibility/check` | Run eligibility check (guest or authenticated) |
| `GET` | `/eligibility/latest` | Latest saved check for current user |
| `GET` | `/stats/public` | Public homepage statistics |

### Student activity

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/saved` | List saved scholarships/schemes |
| `POST` | `/saved/scholarship/:id` | Toggle scholarship bookmark |
| `POST` | `/saved/scheme/:id` | Toggle scheme bookmark |
| `GET` | `/reminders` | List reminders |
| `POST` | `/reminders` | Create reminder |
| `DELETE` | `/reminders/:id` | Delete reminder |
| `GET` | `/recently-viewed` | Recently viewed items |
| `GET` | `/dashboard` | Aggregated dashboard payload |

### Admin

All admin routes require a JWT for a user with the `admin` role.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/admin/stats` | Platform totals and breakdowns |
| `POST` | `/admin/scholarships` | Create scholarship |
| `PUT` | `/admin/scholarships/:id` | Update scholarship and criteria |
| `DELETE` | `/admin/scholarships/:id` | Delete scholarship |
| `POST` | `/admin/schemes` | Create scheme |
| `PUT` | `/admin/schemes/:id` | Update scheme and criteria |
| `DELETE` | `/admin/schemes/:id` | Delete scheme |
| `GET` | `/admin/criteria/:type/:id` | Read criteria |
| `GET` | `/admin/users` | List users |
| `PATCH` | `/admin/users/:id/role` | Change student/admin role |
| `DELETE` | `/admin/users/:id` | Delete user |

---

## Eligibility Logic

Each scheme has criteria with a `field`, `operator`, `value`, `label`, and `required` flag. Supported operators include equality, inequality, numeric comparisons, inclusion, and presence checks.

- A failed **required** criterion makes the scheme `Not Eligible`.
- A missing profile value on a required criterion, or a failed optional criterion, makes the scheme `Potentially Eligible`.
- When all required criteria pass and no optional issue remains, the scheme is `Eligible`.
- Each result includes matched and unmatched criteria so students can see why a scheme was recommended.

The engine is intentionally transparent and rule-based. It is not a substitute for an official eligibility determination.

---

## Data Accuracy and Disclaimer

- Demo scholarships and schemes are seeded with `verified = 0`.
- No official deadlines or benefit amounts are presented as verified. Open/close dates are `null` in seed data.
- Official links point to government portals but may change.
- Users can add their own reminders; these are private notes, not official deadlines.
- Verify every detail on the relevant official portal before applying.

This project is an educational/demo application and is not affiliated with any government department.

---

## Troubleshooting

**`npm.ps1 cannot be loaded because running scripts is disabled`**

Use `npm.cmd` in PowerShell:

```powershell
npm.cmd run dev
```

Or adjust the execution policy for the current user if your environment allows it.

**`node:sqlite` is not available**

Upgrade Node.js to a version that includes `node:sqlite` (22.5+ recommended).

**Port already in use**

Change `PORT` in `server/.env`, then restart the API. Update the client API base if needed.

**Database looks stale**

Stop the server and run `npm run seed`, or delete `server/data/scholarly.db` and restart.

**Blank page in production**

Run `npm run build` before `npm start`, and confirm `client/dist/index.html` exists.

---

## Security Notes

- Replace the demo `JWT_SECRET` and seeded passwords before deployment.
- The demo forgot-password endpoint does not send email and should be replaced with a real reset flow.
- Add rate limiting, HTTPS, and stricter CORS for production.
- Uploaded files, payments, and external notifications are intentionally out of scope.

---

## License

This project is provided for educational and demonstration purposes.
