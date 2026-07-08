# MotoLog — Backend API

Express + MongoDB (Mongoose) REST API for tracking motorcycles and their maintenance history. JWT-protected, multi-user, and ready for Render.

## Project structure

```
server/
├── config/
│   └── db.js                      # MongoDB connection
├── controllers/
│   ├── authController.js          # register / login (issues JWT)
│   ├── motorcycleController.js    # CRUD for motorcycles
│   └── maintenanceLogController.js# CRUD for maintenance logs
├── middleware/
│   └── authMiddleware.js          # `protect` — verifies Bearer JWT
├── models/
│   ├── User.js
│   ├── Motorcycle.js
│   └── MaintenanceLog.js
├── routes/
│   ├── authRoutes.js
│   ├── motorcycleRoutes.js
│   └── maintenanceLogRoutes.js
├── .env.example
├── package.json
└── server.js
```

## Local setup

```bash
cd server
npm install
cp .env.example .env   # then fill in MONGO_URI and JWT_SECRET
npm run dev
```

## API reference

Auth (public):

| Method | Endpoint             | Body                  |
|--------|----------------------|-----------------------|
| POST   | /api/auth/register   | { email, password }   |
| POST   | /api/auth/login      | { email, password }   |

Both return `{ _id, email, token }`. Send the token on every protected request:

```
Authorization: Bearer <token>
```

Motorcycles (protected):

| Method | Endpoint              | Notes                                   |
|--------|-----------------------|-----------------------------------------|
| GET    | /api/motorcycles      | List the user's bikes                   |
| POST   | /api/motorcycles      | { model, totalMileage, nextMaintenanceDue } |
| GET    | /api/motorcycles/:id  |                                         |
| PUT    | /api/motorcycles/:id  | Partial updates allowed                 |
| DELETE | /api/motorcycles/:id  | Cascade-deletes its maintenance logs    |

Maintenance logs (protected):

| Method | Endpoint                      | Notes                                        |
|--------|-------------------------------|----------------------------------------------|
| GET    | /api/logs                     | Optional filter: `?motorcycleId=<id>`        |
| POST   | /api/logs                     | { motorcycleId, type, date, mileage, cost }  |
| GET    | /api/logs/:id                 |                                              |
| PUT    | /api/logs/:id                 | Partial updates allowed                      |
| DELETE | /api/logs/:id                 |                                              |

Creating a log with a mileage higher than the bike's `totalMileage` automatically updates the bike's mileage.

## Deploying to Render

1. Push the repo to GitHub.
2. On Render: **New → Web Service**, connect the repo.
3. Settings:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`.
   (Do **not** set `PORT` — Render injects it.)
5. Optional: set the Health Check Path to `/api/health`.

In MongoDB Atlas, allow access from `0.0.0.0/0` (or Render's static outbound IPs) under Network Access.
