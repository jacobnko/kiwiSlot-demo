# KiwiSlot — Live API Demo

A tiny React + Vite client for the [KiwiSlot API](https://github.com/jacobnko/kiwiSlot) — a
multi-tenant booking backend (NestJS · PostgreSQL · Prisma). It exists to make the headless
API tangible: register a business, manage services/customers, and **watch the double-booking
rule reject concurrent overlapping bookings in real time**.

> This is a thin client — all business logic (auth, tenant isolation, double-booking
> prevention) lives in the backend. The demo just calls the API.

## What it shows
- Register a business + OWNER → JWT (stored in `localStorage`)
- Create & list **Services** (OWNER-only) and **Customers**
- Create a booking, and a **concurrency test**: fire 5 requests for the same slot at once →
  exactly **one `201`** and four **`409`** (the backend's pessimistic lock at work)
- Cancel a booking (frees the slot)

## Stack
React + TypeScript + Vite, Tailwind CSS v4, `sonner` toasts.

## Run locally
```bash
npm install
cp .env.example .env   # point VITE_API_BASE at your API
npm run dev            # http://localhost:5173
```
`VITE_API_BASE` defaults to the live API. For a local backend use
`http://localhost:3333/api/v1` (and make sure the API has CORS enabled).

## Deploy (Vercel)
Import the repo in Vercel (framework: **Vite**), set the env var
`VITE_API_BASE=https://kiwislot.jacobko.app/api/v1`, and deploy. Any static host works.
