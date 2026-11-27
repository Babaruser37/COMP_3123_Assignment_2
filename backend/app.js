const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const logger = require('./config/logger');
const requestLogger = require('./middleware/logger.middleware');
const authRoutes = require('./routes/auth.routes');
const employeeRoutes = require('./routes/employee.routes');

const app = express();
const origins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',').map((origin) => origin.trim());

app.use(helmet());
app.use(cors({ origin: origins }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

const limiter = (max, message) => rateLimit({
  windowMs: 15 * 60 * 1000,
  max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: false, message }
});

const authLimiter = limiter(10, 'Too many requests from this IP, please try again after 15 minutes.');
app.use('/api/v1/user/signup', authLimiter);
app.use('/api/v1/user/login', authLimiter);
app.use('/api/v1/', limiter(100, 'Too many API requests from this IP, please try again later.'));

app.get('/health', (req, res) => {
  res.status(200).json({
    status: true,
    message: 'Server is up and running smoothly',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

app.use('/api/v1/user', authRoutes);
app.use('/api/v1/emp', employeeRoutes);
app.use((req, res) => res.status(404).json({ status: false, message: 'Endpoint not found.' }));
app.use((err, req, res, next) => {
  logger.error(`Unexpected server error: ${err.message}`, { stack: err.stack });
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    status: false,
    message: status < 500 ? err.message : 'Internal Server Error'
  });
});

module.exports = app;
