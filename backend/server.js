require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const seedDemo = require('./config/seed-demo');
const logger = require('./config/logger');
const mongoose = require('mongoose');
const PORT = process.env.PORT || 3000;

async function start() {
  try {
    if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
      throw new Error('MONGODB_URI and JWT_SECRET must be configured');
    }
    await connectDB();
    if (process.env.SEED_DEMO_DATA === 'true') {
      await seedDemo();
    }
    app.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    logger.error(`Server startup failed: ${error.message}`);
    await mongoose.disconnect();
    process.exitCode = 1;
  }
}

start();