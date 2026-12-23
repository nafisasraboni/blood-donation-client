# LifeDrop — Blood Donation Platform (CAT_0002)

A full-stack blood donation application that connects donors, recipients, volunteers, and administrators across Bangladesh.

- **Frontend (live):** https://lifedrop.sraboni.dev
- **Backend API (live):** https://api.blood.sraboni.dev
- **Client repository:** https://github.com/nafisasraboni/blood-donation-client
- **Server repository:** https://github.com/nafisasraboni/blood-donation-server
- **Author:** Nafisa Tabassum Sraboni

## Purpose

LifeDrop makes it easy to find active blood donors by blood group and location, publish blood donation requests with hospital and schedule details, respond to requests, and manage the whole process with role-based access control. The platform also accepts community funding through SSLCommerz and includes an AI-powered blood donation assistant.

## Admin Credentials

| Field | Value |
| --- | --- |
| Email | `admin@blooddonation.dev` |
| Password | `Admin@2026` |

> Change the password before using this project outside the assignment environment. The admin account is created from the server repository with `npm run seed:admin`.

## Key Features

- **Authentication:** Email/password registration and login with BetterAuth; no email verification or password reset friction.
- **JWT + role-based authorization:** BetterAuth `jwt` + `bearer` plugins, role and blocked-status checks on protected APIs.
- **Three roles:** `donor`, `volunteer`, and `admin` with role-specific dashboards and permissions.
- **Donor dashboard:** welcome panel, up to 3 recent own requests (hidden when empty), and "View my all request".
- **Donation requests:** create, view details, donate/accept, edit, delete with confirmation, status filters, pagination, and in-progress donor information.
- **Volunteer tools:** view/filter all requests and update request status only.
- **Admin tools:** all-user table with active/blocked filters, pagination, block/unblock, make volunteer, make admin; full request management.
- **Profile page:** read-only profile form with an edit toggle; email always locked; avatar upload via imgBB.
- **Donor search:** filter by blood group, district, and upazila; empty by default; download results as PDF.
- **Funding:** private funding history table and SSLCommerz sandbox checkout with server-side validation, IPN, and callback handling.
- **AI chatbot:** floating blood donation assistant powered by DeepSeek with a healthcare-professional disclaimer.
- **Visuals:** responsive layout, Framer Motion landing animations, daily/weekly/monthly Recharts dashboard chart, and a consistent red/slate theme.

## Tech Stack & npm Packages

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4 + `@tailwindcss/turbopack`
- **UI primitives:** shadcn/ui-style components built with `class-variance-authority`, `clsx`, and `tailwind-merge`
- **Icons:** `lucide-react`
- **Animation:** `framer-motion`
- **Charts:** `recharts`
- **PDF export:** `jspdf`
- **Auth API:** BetterAuth on the Express server (`/api/auth/*`)

## Getting Started

```bash
npm install
cp .env.example .env.local
# Fill in NEXT_PUBLIC_API_URL and NEXT_PUBLIC_IMGBB_API_KEY
npm run dev
```

Open http://localhost:3000.

### Environment Variables

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Express API base URL, e.g. `http://localhost:5000` or `https://api.blood.sraboni.dev` |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Public imgBB key for avatar uploads |

`BETTER_AUTH_SECRET` is intentionally kept only in the server repo and is never exposed to the browser.

### Scripts

```bash
npm run dev      # start development server
npm run build    # production build
npm run start    # serve production build
npm run lint     # ESLint
```

## Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Landing page, banner, features, contact form, footer |
| `/login`, `/register` | Public | Authentication |
| `/donation-requests` | Public | Pending donation requests (public fields only) |
| `/donation-requests/[id]` | Private | Request details + donate confirmation modal |
| `/search` | Public | Donor search + PDF export |
| `/funding` | Private | Funding history + SSLCommerz contribution |
| `/funding/[result]` | Private | Payment result / validation |
| `/dashboard` | Private | Donor, volunteer, or admin dashboard |
| `/dashboard/profile` | Private | Read-only profile with edit toggle |
| `/dashboard/my-donation-requests` | Private | Donor's request table |
| `/dashboard/create-donation-request` | Private | Create request form |
| `/dashboard/edit-donation-request/[id]` | Private | Edit request form |
| `/dashboard/all-blood-donation-request` | Admin / Volunteer | All requests table |
| `/dashboard/all-users` | Admin | User management table |

## Role Permissions

- **Donor:** create, edit, and delete own requests; view request details; accept pending requests; mark in-progress own requests as done/canceled; update profile.
- **Volunteer:** view/filter all requests and update request status only; can create requests.
- **Admin:** full user management and full donation-request management, in addition to donor capabilities.
- **Blocked users:** cannot sign in, are rejected with 403 on protected APIs, and their active sessions are removed.

## Deployment

Set the production environment variables before building:

```bash
NEXT_PUBLIC_API_URL=https://api.blood.sraboni.dev
NEXT_PUBLIC_IMGBB_API_KEY=<imgbb key>
npm run build
npm run start
```

For Cloudflare Pages, deploy through the Cloudflare Next.js adapter (OpenNext) or a supported Next.js runtime, with the two public environment variables configured in the host dashboard. The API must be deployed separately with CORS and BetterAuth URLs pointing to `https://lifedrop.sraboni.dev` and `https://api.blood.sraboni.dev`.
