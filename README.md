# Student Academic Portal

A modern, responsive, full-stack student academic records portal. No database —
an Excel (`.xlsx`) file is the single source of truth, read fresh on every request.

## Stack

- **Frontend:** Next.js 14 (App Router), React, TypeScript, Tailwind CSS, Framer Motion
- **Backend:** Next.js API Routes (Node.js runtime)
- **Excel processing:** `xlsx` (SheetJS)
- **Charts:** Recharts
- **Storage:** Local filesystem (`/data/students.xlsx`, `/public/branding/logo.*`) — **no external database**

## Quick Start

```bash
npm install
npm run seed      # generates a sample data/students.xlsx you can log in with
npm run dev
```

Open http://localhost:3000

**Try it immediately** with the sample data (already included in `/data/students.xlsx`):
- Student login: `aarav.kumar@gmail.com`, `meera.iyer@gmail.com`, or `rohan.das@gmail.com`
- Admin panel: http://localhost:3000/admin/login — password `admin123` (see `.env.local`)

## Configuration

Copy `.env.local.example` to `.env.local` (already done for you with demo defaults) and set:

| Variable | Purpose |
|---|---|
| `SESSION_SECRET` | Long random string used to sign login session cookies |
| `ADMIN_PASSWORD` | Password required to access `/admin` |
| `NEXT_PUBLIC_SCHOOL_NAME` | Fallback school name shown in the UI |

**Change both `SESSION_SECRET` and `ADMIN_PASSWORD` before deploying.**

## How data flows

1. The administrator uploads an `.xlsx` file from `/admin` (or drops one into `data/students.xlsx`).
2. Every API request re-reads the file straight from disk — there is no caching or database sync step, so replacing the file takes effect immediately.
3. When a student logs in with their Gmail ID, the backend searches the **Gmail ID** column for a match, creates a signed session cookie, and from then on every API call re-derives that student's row from their session's Gmail — never trusting a client-supplied ID.
4. The frontend never receives the full spreadsheet — only the single matched row, shaped into JSON.

## Excel file format

One row per student. Recognized identity columns (header matching is case-insensitive):

| Column | Accepted headers |
|---|---|
| Name | `Student Name`, `Name` |
| Login ID | `Gmail ID`, `Gmail`, `Email`, `Email ID` |
| Class | `Class`, `STD`, `Grade` |
| Section | `Section`, `Sec` |
| Roll number | `Roll Number`, `Roll No` |
| Remarks | `Teacher Remarks`, `Remarks` |
| Photo | `Photo`, `Photo URL`, `Image URL` (a public image link) |

### Subjects — fully dynamic, no hardcoding

There is no fixed subject list anywhere in the code. **Every column that isn't one of
the identity columns above becomes a subject card automatically.** To add a subject,
just add a column in Excel — nothing to configure, nothing to deploy.

To give a subject multiple exams over time, name its columns:

```
<Subject> - <Exam Name>
```

Examples: `Mathematics - Term 1`, `Mathematics - Term 2`, `Mathematics - Final Exam`.
A plain column named exactly `Mathematics` (no dash) is also accepted as a single
"Marks" entry. Add as many exam columns as you like — a subject can carry any number
of exams, and a brand-new subject (say, `Computer Science` or `Physical Education`)
appears as a new dashboard card the moment its column exists in the sheet.

**Duplicate-safe:** grouping is case-insensitive, so `Mathematics - Term 1` and
`mathematics - Term 2` are correctly merged into one `Mathematics` subject rather than
creating two cards — a stray capitalization difference in the sheet never splits a
subject in two.

Columns are read left-to-right, so the right-most exam column for a subject is
treated as the "latest" result and the one before it as "previous," which drives the
trend arrow and the performance graph on each subject page. The Admin Panel's
"Student Records" section shows exactly which subjects and how many exams were
detected after every upload, so you can confirm the sheet was read correctly.

## Security notes

- No passwords, OTP, or OAuth — login is a Gmail-ID lookup against the sheet, matching the brief.
- Session cookies are `httpOnly`, `sameSite=lax`, and HMAC-signed with `SESSION_SECRET` — they only store the student's Gmail, never their record, and every API call re-reads the sheet.
- `middleware.ts` blocks unauthenticated access to `/dashboard`, `/subject/*`, and `/admin` at the edge; each API route independently re-verifies the signed cookie server-side (defense in depth).
- The admin panel is protected by a separate password (`ADMIN_PASSWORD`) and is fully independent of student sessions.
- `/api/student/me` returns only the authenticated student's own record — the full workbook is never sent to the browser.

## Project structure

```
src/
  app/
    page.tsx                  Student login
    dashboard/page.tsx        Student dashboard (server) → DashboardClient
    subject/[subject]/page.tsx  Subject detail (server) → SubjectDetailClient
    admin/login/page.tsx      Admin login
    admin/page.tsx            Admin panel (server) → AdminPanelClient
    api/
      auth/login, auth/logout             Student session
      student/me                          Returns only the logged-in student's row
      admin/login, admin/logout           Admin session
      admin/upload-excel                  Replace data/students.xlsx
      admin/upload-logo                   Replace public/branding/logo.*
      admin/status                        Admin dashboard summary
      admin/announcements                 CRUD for dashboard announcements
  components/                 UI building blocks (glass cards, subject cards, charts…)
  lib/
    excel.ts                  All Excel reading/parsing/lookup logic
    session.ts                Signed-cookie session helper (HMAC, no JWT dependency)
    auth.ts                   Cookie → session-payload helpers for server components/routes
    admin.ts                  Announcements + logo file helpers
    constants.ts               Fixed subject list, file paths, cookie names
  middleware.ts                Route-level auth guard
data/
  students.xlsx                The live data source (replace via /admin, or by hand)
public/branding/
  logo.*                       The live school logo (replace via /admin)
```

## Deploying

This app writes to the local filesystem (`data/`, `public/branding/`), so deploy it
somewhere with a **persistent writable disk** (a VM, a Docker container with a mounted
volume, Render/Railway with a persistent disk, etc.) rather than a purely serverless/
read-only platform — otherwise uploaded files won't survive a redeploy.
