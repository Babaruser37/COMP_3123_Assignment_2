


# Assignment 2: Backend Migration

The existing Assignment 1 backend is now in `backend/`. The React frontend and Docker Compose configuration will be added in later stages.

# Setup Instructions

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
```

Start your local MongoDB server. If you already have an Assignment 1 `.env`, update its database URI yourself before starting; the existing file was preserved.

## Run the application

Development mode: `npm run dev`

Production mode: `npm start`

Run tests: `npm test`
# Project Structure
```txt
backend/
├── config/         # Database and Winston logger configuration
├── controllers/    # Request logic for users and employees
├── middleware/     # Authentication and request logging
├── models/         # User and Employee Mongoose schemas
├── routes/         # Express route handlers
├── tests/          # Jest integration test suite
├── validators/     # Express-validator input rules
├── app.js          # Express application and middleware
└── server.js       # Main application entry point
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