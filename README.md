# Smart Library Management System

AI-powered library platform with book management, personalized recommendations, real-time updates, and analytics dashboards.

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, ShadCN-style UI, Framer Motion, Recharts, Socket.io Client
- **Backend:** Node.js, Express.js, Socket.io
- **Database:** MongoDB with Mongoose
- **Auth:** JWT + bcrypt

## Prerequisites

- Node.js 18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

## Quick Start

### 1. MongoDB

**No MongoDB installed?** The project defaults to in-memory mode (`USE_MEMORY_DB=true` in `backend/.env`). Data resets when the server stops; the API auto-seeds on startup.

**Local:** Set `USE_MEMORY_DB=false`, start MongoDB on `mongodb://127.0.0.1:27017`, then run `npm run seed`.

**Atlas:** Set `USE_MEMORY_DB=false` and copy your connection string into `backend/.env`:

```
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/smart_library
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env   # edit if needed
npm run seed             # seed database with sample data
npm run dev              # starts on http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev              # starts on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

## Demo Accounts

| Role  | Email                    | Password  |
|-------|--------------------------|-----------|
| Admin | admin@smartlibrary.com   | admin123  |
| User  | sarah@example.com        | user123   |
| User  | michael@example.com      | user123   |

## Features

- Landing page with modern SaaS UI
- JWT authentication (register/login)
- User dashboard with stats, borrows, recommendations
- Book library with search, filter, sort, borrow
- AI recommendation engine (history, genres, similar users, trending)
- User profile with reading/borrow history
- Analytics dashboards (user + admin)
- Admin panel (CRUD books, manage users, overdue tracking)
- Real-time notifications via Socket.io

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/books` | List books |
| POST | `/api/transactions/borrow` | Borrow book |
| POST | `/api/transactions/return` | Return book |
| GET | `/api/recommendations` | User recommendations |
| GET | `/api/analytics` | Admin analytics |
| GET | `/api/admin/dashboard` | Admin dashboard |

## Project Structure

```
├── backend/
│   ├── server.js
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       └── seed/
└── frontend/
    └── src/
        ├── components/
        ├── context/
        ├── hooks/
        ├── layouts/
        ├── pages/
        └── services/
```

## Production Build

```bash
cd frontend && npm run build
cd backend && npm start
```

Set `NODE_ENV=production` and use a strong `JWT_SECRET` in production.

## License

MIT
