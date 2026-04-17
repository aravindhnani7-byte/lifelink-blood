# LifeLink - Blood & Organ Donation Network

LifeLink is a modern full-stack web application that connects blood donors, recipients, and donation camps with location-aware donor search, donation eligibility tracking, emergency request broadcasting, verified camp discovery, and organ donation awareness.

## Highlights

- React frontend with responsive CSS Modules, light-first visual design, subtle motion, and dark mode toggle.
- Express + MongoDB backend with JWT authentication and role-based authorization.
- Location-aware donor matching using geospatial queries and a simple AI-style scoring model.
- Donation cooldown tracking based on a 90-day rule.
- Fraud scoring for emergency requests before wide donor notifications are sent.
- Verified camp discovery, admin moderation, organ donation pledge flow, and notifications.
- Offline-friendly frontend fallback with a service worker and seeded preview data.

## Tech Stack

- Frontend: React, React Router, React Hooks, React Leaflet, CSS Modules, Vite
- Backend: Node.js, Express, Mongoose, JWT, Helmet, rate limiting
- Database: MongoDB
- Maps: Leaflet + OpenStreetMap tiles

## Project Structure

```text
.
├── frontend
│   ├── public
│   └── src
│       ├── app
│       ├── components
│       ├── context
│       ├── data
│       ├── hooks
│       ├── pages
│       ├── services
│       └── utils
├── backend
│   └── src
│       ├── config
│       ├── controllers
│       ├── middleware
│       ├── models
│       ├── routes
│       ├── scripts
│       └── utils
└── package.json
```

## Environment Variables

Create these files before running the app:

### Frontend

Copy `frontend/.env.example` to `frontend/.env`

```bash
VITE_API_URL=http://localhost:5000/api
```

### Backend

Copy `backend/.env.example` to `backend/.env`

```bash
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/lifelink
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ENCRYPTION_KEY=replace-with-32-char-secret-key-1234
```

## Run Locally

Install dependencies in both apps:

```bash
npm run install:all
```

Or install them separately:

```bash
cd backend && npm install
cd ../frontend && npm install
```

Start MongoDB, then seed the database:

```bash
npm run seed
```

Start the backend:

```bash
npm run dev:backend
```

Start the frontend in another terminal:

```bash
npm run dev:frontend
```

Frontend URL: `http://localhost:5173`

Backend URL: `http://localhost:5000`

## Seeded Demo Accounts

- Admin: `admin@lifelink.app` / `Password123!`
- Donor: `donor.riya@lifelink.app` / `Password123!`
- Recipient: `recipient.ananya@lifelink.app` / `Password123!`

## Core API Endpoints

### Authentication

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Platform

- `GET /api/platform/overview`
- `GET /api/platform/dashboard`
- `GET /api/platform/awareness`

### Donors

- `GET /api/donors/nearby`
- `PATCH /api/donors/availability`

### Camps

- `GET /api/camps`
- `POST /api/camps/:id/register`

### Emergency

- `GET /api/emergency/nearby`
- `POST /api/emergency`

### Notifications

- `GET /api/notifications`
- `PATCH /api/notifications/:id/read`

### Organ Pledges

- `POST /api/pledges`

### Admin

- `GET /api/admin/analytics`
- `PATCH /api/admin/camps/:id/approve`
- `DELETE /api/admin/users/:id`

## Security Notes

- Passwords are hashed with bcrypt.
- Optional sensitive contact fields can be encrypted before storage.
- JWTs protect authenticated routes.
- Exact donor coordinates are not exposed in donor cards; only approximate radius labels are sent to the UI.
- Emergency requests are fraud-scored before broad donor notifications are triggered.
- Helmet, CORS, and request rate limiting are enabled.
- Admin accounts are not open for public self-registration.

## Smart Features Implemented

- Geospatial donor search with blood-group compatibility matching.
- Availability toggles and cooldown-aware eligibility labels.
- Fraud scoring for suspicious emergency requests.
- Notification feed and camp reminder flow.
- Admin moderation for flagged requests, pending camps, and fake account removal.
- Organ donation myths-vs-facts content plus pledge storage.
- PWA manifest and service worker for install/offline-friendly frontend behavior.

## Notes

- The frontend includes fallback mock data so the UI remains explorable even if the backend is unavailable.
- Google Maps is not required; the app uses Leaflet with OpenStreetMap tiles.
- Email/SMS delivery is left ready for future integration through the notification pipeline.
