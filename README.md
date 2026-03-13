# Handtech Works Holdings — CRM System

A full-stack Customer Relationship Management system built for **Handtech Works Holdings**, a multidisciplinary engineering and property services company based in Tembisa, South Africa.

---

## About Handtech Works Holdings

Founded in 2020, Handtech Works Holdings is a trusted provider of engineering and property services across South Africa. With a team of 50+ skilled professionals and 1,000+ completed projects, the company delivers reliable, compliant, and high-quality work across four core service areas:

- **Electrical Services** — Installations & maintenance for residential and commercial properties, fully compliant with SANS 10142-1
- **Solar Power Solutions** — Design, installation, and maintenance of renewable energy systems
- **Security Systems** — Electric fencing, CCTV surveillance, and access control
- **Plumbing Services** — Installations, repairs, and emergency maintenance

**Contact:** info@handtech.co.za | +27 62 724 0242

---

## CRM Features

### Core Modules
- **Dashboard** — Real-time overview with KPI cards, revenue charts, and lead conversion metrics
- **Clients & Contacts** — Full client management with communication history and service interest tracking
- **Leads & Pipeline** — Kanban-style pipeline with drag-and-drop status transitions
- **Quotes & Jobs** — Quote generation with line items and VAT calculation, seamless quote-to-job conversion
- **Service Scheduling** — Calendar view with technician assignment and availability tracking
- **Team Management** — Technician profiles with skills, certifications, and job history
- **Follow-ups & Reminders** — Automated maintenance reminders and notification system
- **Reports** — Revenue trends, job breakdowns, lead sources, and compliance tracking

### Key Capabilities
- South African Rand (ZAR) currency formatting throughout
- SA phone number validation (+27 format)
- SANS 10142-1 electrical compliance tracking with Certificate of Compliance (COC) management
- Residential and commercial client type support
- Role-based access control (Admin, Manager, Technician)
- Auto-generated quote numbers (QTE-YYYY-NNNNN) and job numbers (JOB-YYYY-NNNNN)
- 15% VAT calculation on all quotes

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 · TypeScript · Tailwind CSS · shadcn/ui |
| Backend | Node.js · Express · TypeScript |
| Database | PostgreSQL · Prisma ORM |
| Auth | JWT (access + refresh tokens) |
| Charts | Recharts |
| Calendar | FullCalendar |
| Forms | React Hook Form + Zod validation |
| State | TanStack React Query |

---

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm 9+

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd handtech

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your PostgreSQL connection string and secrets

# Run database migrations
npx prisma migrate dev --name init

# Seed demo data
npx prisma db seed

# Start development servers (API + Client)
npm run dev
```

The API runs on `http://localhost:5000` and the client on `http://localhost:5173`.

### Default Login
- **Email:** admin@handtech.co.za
- **Password:** Handtech2026!

---

## Project Structure

```
handtech/
├── prisma/              # Database schema, migrations, and seed data
├── server/              # Express API backend
│   └── src/
│       ├── config/      # Database client, environment config
│       ├── middleware/   # Auth, validation, error handling
│       ├── routes/      # API route definitions
│       ├── controllers/ # Request handlers
│       ├── services/    # Business logic
│       ├── validators/  # Zod request schemas
│       └── utils/       # JWT, password, numbering utilities
├── client/              # React frontend
│   └── src/
│       ├── components/  # UI components by module
│       ├── pages/       # Route page components
│       ├── hooks/       # React Query data hooks
│       ├── context/     # Auth context provider
│       ├── lib/         # API client, utilities, constants
│       ├── routes/      # Route configuration
│       └── types/       # TypeScript interfaces
└── package.json         # Workspace root
```

---

## API Overview

All endpoints are prefixed with `/api/v1` and require JWT authentication (except login).

| Module | Endpoints |
|--------|-----------|
| Auth | `POST /login` · `POST /register` · `GET /me` |
| Dashboard | `GET /stats` · `GET /jobs-by-service` · `GET /monthly-revenue` |
| Clients | Full CRUD + communications |
| Leads | Full CRUD + pipeline view + status transitions |
| Quotes | Full CRUD + convert to job + duplicate |
| Jobs | Full CRUD + compliance tracking |
| Technicians | Full CRUD + job history + schedule |
| Calendar | Schedule entries + availability |
| Reminders | CRUD + upcoming notifications |
| Reports | Revenue · Jobs · Leads · Compliance |

---

## Branding

| Element | Value |
|---------|-------|
| Primary Colour | Dark Navy Blue `#0D1B3E` |
| Accent Colour | Orange `#F97316` |
| Currency | South African Rand (ZAR, R) |
| Compliance | SANS 10142-1 (Electrical) |

---

## Scripts

```bash
npm run dev           # Start both API and client in development
npm run dev:server    # Start API only
npm run dev:client    # Start client only
npm run build         # Production build
npm run db:migrate    # Run Prisma migrations
npm run db:seed       # Seed database with demo data
npm run db:studio     # Open Prisma Studio
```

---

Built by [7squareinc.com](https://7squareinc.com)
