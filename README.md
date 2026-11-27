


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

## Employee Routes (/api/v1/emp)

Header required for all employee routes: Authorization: Bearer <JWT_TOKEN>

GET /employees : Fetch all employees owned by authenticated user

POST /employees : Create a new employee entry

GET /employees/:eid : Fetch specific employee by ID (ownership enforced)

PUT /employees/:eid : Update existing employee by ID (ownership enforced)

DELETE /employees : Delete employee using query parameter ?eid=ID