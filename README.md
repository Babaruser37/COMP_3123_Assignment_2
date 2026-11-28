


# Assignment 2: Employee Manager

The existing Assignment 1 backend is in `backend/`; the React frontend is in `frontend/`. Docker Compose runs both applications and MongoDB.

# Setup Instructions

## Run with Docker Compose

Install Docker Desktop and start its engine. From the project root:

1. Copy `.env.example` to `.env` and replace `JWT_SECRET` with a long, random secret. Never commit `.env`.
2. Run `docker compose up -d --build`.
3. Open `http://localhost:5173`. The backend health check is at `http://localhost:3000/health`.
4. To stop the containers, run `docker compose down`.

The root `.env` configures Compose, not the separate local-development `.env` files. If you change `FRONTEND_PORT` or `BACKEND_PORT`, also update `FRONTEND_ORIGIN` and `VITE_API_BASE_URL` to match the browser-accessible URLs, then rebuild with `docker compose up -d --build`. The frontend API URL is embedded at build time.

The backend connects to MongoDB over the Compose network; MongoDB is not published to the host. This local development setup does not enable MongoDB authentication and should not be exposed publicly. Named volumes preserve the database, employee pictures, and backend logs across container restarts and `docker compose down`. Back up both the database and picture volumes. `docker compose down -v` deletes these volumes and their data.

For troubleshooting, use `docker compose ps` and `docker compose logs backend`. The backend writes logs to both the log volume and the container console.

## Run locally without Docker

Use Node.js 20.19 or later.

Clone the repository, enter the backend directory, and install dependencies:
```
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example` and configure the values:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/comp3123_assignment2
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
FRONTEND_ORIGIN=http://localhost:5173
UPLOAD_DIR=uploads
```

Start your local MongoDB server. If you already have an Assignment 1 `.env`, update its database URI yourself before starting; the existing file was preserved.

## Run the application

Development mode: `npm run dev`

Production mode: `npm start`

Run tests: `npm test`

## Optional demo data

For local development, add `SEED_DEMO_DATA=true` to `backend/.env` and start the backend. Sign in with username `demo` and password `Demo123!` to see three sample employees. These employees belong to the demo account and are not visible to other users.

The demo data is seeded once per database; restarting the backend does not restore deleted or changed demo records. Use the demo account only for local development. Docker Compose does not currently pass `SEED_DEMO_DATA` to the backend.

## Run the frontend

In a second terminal:
```
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend uses React, React Router, Axios, and Tailwind CSS. Its default API URL is `http://localhost:3000/api/v1`; to change it, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL` before starting the frontend. The backend's `FRONTEND_ORIGIN` must match the browser's frontend origin.

The JWT is kept in browser session storage for the current tab and removed on sign-out or a 401 response. It survives refreshes in that tab but is readable by JavaScript, so an XSS vulnerability could expose it. The frontend communicates only with the API, never directly with MongoDB.

Run `npm run build` in `frontend/` to build the production frontend.

# Project Structure
```txt
├── docker-compose.yml
├── backend/        # Express API, MongoDB models, uploads, and logs
└── frontend/       # React application
```
# API Endpoints

## Health Check

GET /health : Verify API server status

## User Routes (/api/v1/user)

POST /signup : Register a new user account

POST /login : Authenticate user and receive JWT token

Signup requires a username (3-100 characters), valid email, and a password of at least 6 characters and at most 72 UTF-8 bytes. Login accepts a username or email and a password. Invalid input returns HTTP 400 with validation details; submitted values are omitted from those details. Request URLs, including query parameters, are logged.

## Employee Routes (/api/v1/emp)

Header required for all employee routes: Authorization: Bearer <JWT_TOKEN>

GET /employees : Fetch all employees owned by authenticated user

Optional query parameters `department` and `position` filter this list using case-insensitive partial matches. If both are provided, both must match. Empty or whitespace-only values are ignored; each value is limited to 100 characters. Special characters are treated literally. Repeated parameters and control characters are rejected with HTTP 400.

Example: `GET /api/v1/emp/employees?department=engineering&position=developer`

POST /employees : Create a new employee entry

GET /employees/:eid : Fetch specific employee by ID (ownership enforced)

PUT /employees/:eid : Update existing employee by ID (ownership enforced)

DELETE /employees : Delete employee using query parameter ?eid=ID

DELETE /employees/:eid : Delete employee by ID

Employee IDs must be valid MongoDB ObjectIds. Employee creation and full updates require all employee fields listed in the model. The server assigns ownership from the JWT; clients must not supply a `user` field. Reads, updates, and deletes only affect employees owned by the authenticated user.

## Employee pictures

`POST /api/v1/emp/employees/:eid/picture` uploads or replaces an optional picture. Send a `multipart/form-data` file named `picture` with the bearer token. JPEG and PNG files up to 2 MB are accepted; the server checks and re-encodes the image, with a 16-megapixel limit and an 8 MB processed-file limit.

`GET /api/v1/emp/employees/:eid/picture` returns the picture bytes to its owner. It returns 404 if the employee or picture does not exist or is not owned by the caller. Pictures are not publicly served; a frontend should make an authenticated request and display the returned blob.

Pictures are stored in `backend/uploads` by default, or in the directory configured by `UPLOAD_DIR` (relative paths are resolved from `backend/`). Back up this directory alongside the database. Replacement and employee deletion remove the previous picture. If file cleanup fails after a database change, the API reports that partial failure and logs the filename for manual cleanup. A database error during upload may also leave a file that needs manual review; do not remove a file while an employee still references it.