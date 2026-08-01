# Full-Stack Store Rating Application

A production-ready Full-Stack application that allows consumers to view and rate stores. The application is built using React (Vite, Material UI) on the frontend, and Express (Node.js, Prisma ORM, PostgreSQL) on the backend.

---

## Project Structure

```
Roxiler Fullstack Assignment/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma         # Database schema
│   ├── src/
│   │   ├── config/               # Database config (Prisma Client)
│   │   ├── controllers/          # Business logic handlers
│   │   ├── middleware/           # Auth, Role guards, and Error handlers
│   │   ├── routes/               # Express endpoints router
│   │   ├── services/             # Helper services (hashing, JWT tokens)
│   │   ├── utils/                # Standardized errors (ApiError)
│   │   ├── validators/           # Custom validation checks
│   │   ├── app.js                # Express app setup
│   │   └── server.js             # Express start script
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── api/                  # Axios HTTP client configuration
│   │   ├── components/           # Protected Route guards
│   │   ├── context/              # Authentication session provider
│   │   ├── hooks/                # LocalStorage custom hook
│   │   ├── layouts/              # Theme wrapper and Navigation bar layout
│   │   ├── pages/                # Home, Login, Register, Stores, Dashboards
│   │   ├── routes/               # Routing map
│   │   ├── utils/                # Helper functions
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database instance

### 1. Environment Variables Configuration

#### Backend Setup
Create a `.env` file inside the `backend/` directory and configure the environment variables:
```env
PORT=5000
DATABASE_URL="postgresql://postgres:password@localhost:5432/store_rating_db?schema=public"
JWT_SECRET="your_jwt_secret_key_here"
JWT_EXPIRES_IN="7d"
NODE_ENV="development"
```

---

### 2. Database Migration

Once PostgreSQL is running and you have configured the `DATABASE_URL` in the `.env` file, run the following commands in the `backend/` directory to generate the Prisma client and apply migrations:

```bash
cd backend
# Generate Prisma Client
npm run prisma:generate

# Create/Apply migrations to PostgreSQL database
npm run prisma:migrate
```

---

### 3. Run Commands

#### Starting Backend Server
In the `backend/` directory:
```bash
# Run in development mode (using nodemon)
npm run dev

# Run in production mode
npm start
```

#### Starting Frontend App
In the `frontend/` directory:
```bash
# Install dependencies
npm install

# Run frontend in development mode (on http://localhost:3000)
npm run dev

# Build frontend for production
npm run build
```

---

## API Endpoints

All backend routes are prefixed with `/api`.

### 1. Authentication
| Endpoint | Method | Middleware | Description |
| :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | `validateRegister` | Register a new user |
| `/api/auth/login` | `POST` | `validateLogin` | Login user, returns JWT token |
| `/api/auth/change-password` | `POST` | `auth, validateChangePassword` | Changes current user password |

### 2. Consumer Stores & Ratings
| Endpoint | Method | Middleware | Description |
| :--- | :--- | :--- | :--- |
| `/api/stores` | `GET` | `auth` | Lists all stores, search by name/address, includes averages and user rating |
| `/api/ratings` | `POST` | `auth` | Submits a new rating for a store (1 rating limit per store) |
| `/api/ratings/:storeId` | `PUT` | `auth` | Updates an existing rating on a store |

### 3. Store Owner Dashboard
| Endpoint | Method | Middleware | Description |
| :--- | :--- | :--- | :--- |
| `/api/owner/dashboard` | `GET` | `auth, authorize('OWNER')` | Returns overall average rating and list of reviews for owned stores |

### 4. Admin Dashboard & CRUD
| Endpoint | Method | Middleware | Description |
| :--- | :--- | :--- | :--- |
| `/api/admin/dashboard` | `GET` | `auth, authorize('ADMIN')` | Returns overall stats (total users, stores, ratings) |
| `/api/admin/users` | `GET` | `auth, authorize('ADMIN')` | Lists users (filters: name/email/role/address, sort: name/email) |
| `/api/admin/users` | `POST` | `auth, authorize('ADMIN')` | Create new user account |
| `/api/admin/users/:id` | `GET` | `auth, authorize('ADMIN')` | View user profile details and rating log |
| `/api/admin/stores` | `GET` | `auth, authorize('ADMIN')` | Lists all stores in directory |
| `/api/admin/stores` | `POST` | `auth, authorize('ADMIN')` | Create new store |
