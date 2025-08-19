# Workflow Server

## Setup
1. Create DB and run `sql/schema_final.sql` in pgAdmin.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` and `JWT_SECRET`.
3. Install deps and run:
```bash
npm i
npm run dev
```
4. API runs at `http://localhost:4000`.
