# CivicShield — JanSeva Welfare Ledger (Pure MERN Stack)

A from-scratch **MongoDB + Express + React + Node.js** implementation of SchemeMatch CivicShield with an editorial "JanSeva Passbook" design system.

## Stack
- **MongoDB + Mongoose**: 35 government welfare schemes, citizen accounts, applications, 4-stage timelines, document checklists, DBT instalments, officer SLA tracking, and vigilance complaints. (Includes an automatic `mongodb-memory-server` fallback in development if a local `mongod` instance is not running.)
- **Express + JWT + Multer + Bcrypt**: REST API (`/api/auth`, `/api/schemes`, `/api/applications`, `/api/complaints`, `/api/assistant`) with multipart file uploads stored in `server/uploads/`.
- **React 18 + Vite + React Router**: Warm archival paper & deep indigo ink ledger interface (`Fraunces`, `Plus Jakarta Sans`, `Noto Sans Devanagari`, `JetBrains Mono`).

## Quick Start

```bash
npm run install:all
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api/health`

## Seeded Demo Accounts
- **Citizen**: `ashish@civicshield.in` / `Citizen@123`
- **Nodal Officer (Admin)**: `admin@civicshield.in` / `Admin@123`

To connect to a persistent MongoDB Atlas or local `mongod` database, update `server/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/civicshield
```

Then optionally reset & seed with:

```bash
npm run seed
```
