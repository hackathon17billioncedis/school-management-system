# School Management System

Full-stack school admin app: admissions, attendance, grades, per-role dashboards.

**Live:** https://school-management-system-hackathon17billioncedis-projects.vercel.app

## Demo accounts

| Role | Email | Password |
|---|---|---|
| ADMIN | admin@school.local | schooladmin123 |
| TEACHER | grace.hopper@school.local | gracehopper123 |
| TEACHER | alan.turing@school.local | alanturing123 |
| STUDENT | ada@school.local | adalovelace123 |
| STUDENT | marie@school.local | mariecurie123 |
| STUDENT | charles@school.local | charlsdarwin123 |

## Stack

- **Next.js 14** — App Router, Server Actions, Server Components
- **TypeScript (strict)**
- **Tailwind CSS + shadcn/ui** (new-york style, lucide icons)
- **PostgreSQL** — hosted on [Neon](https://neon.tech)
- **Prisma** — ORM (schema in `prisma/schema.prisma`)
- **NextAuth.js v5 (Auth.js)** — credentials provider, Prisma adapter
- **sonner** — toast notifications
- **next-themes** — dark mode

## Roles

| Role | Routes |
|---|---|
| ADMIN | `/admin` dashboard + Students, Teachers, Classes, Subjects |
| TEACHER | `/teacher` dashboard, attendance, grades |
| STUDENT | `/student` profile, attendance history, grades |

## Setup

```bash
npm install
npx prisma generate
npx prisma db push   # or connect Neon + `npx prisma db push`
cp .env.example .env
```

Then fill in `DATABASE_URL`, `NEXTAUTH_SECRET` and run:

```bash
npm run dev
```

## Scripts

- `npm run dev` — dev server
- `npm run build` — production build
- `npm run prisma:studio` — open the database browser
- `node scripts/seed.ts` (tsx) — create the first admin account

## Notes

- `scripts/seed.ts` uses `BOOTSTRAP_ADMIN_EMAIL` / `BOOTSTRAP_ADMIN_PASSWORD` (defaults in `.env.example`).
- Students register with names + DOB + class. Teachers register with department. Admins register bare.
- Attendance is unique per (student, date); a second save on the same date updates instead of duplicating.
