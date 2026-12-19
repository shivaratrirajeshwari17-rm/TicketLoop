# TicketLoop – Event Ticket Exchange

A complete MERN-stack college ticket exchange platform.

## Prerequisites

- Node.js 18+
- MongoDB local instance or MongoDB Atlas

## Setup

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

In a second terminal:

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

Configure `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and admin credentials in `server/.env`.
The server creates the configured initial admin account on startup.

## Test accounts

Register a student through the UI. Default local admin:

- Email: `admin@ticketloop.local`
- Password: `ChangeMe123!`

Change these credentials in `server/.env` before real use.

## Production

- Build the client with `npm run build` and deploy the `dist` directory to Vercel.
- Set `VITE_API_URL` to the deployed backend `/api` URL.
- Deploy `server` to Render and set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
- Use MongoDB Atlas and persistent object storage for production uploads. This repository stores uploaded files in `server/uploads` for local development.
