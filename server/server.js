const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');

// Connect to database
connectDB();

const app = express();

// Middleware
const allowedOrigins = process.env.CORS_ORIGIN
    ?.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: allowedOrigins?.length
        ? allowedOrigins
        : process.env.NODE_ENV === 'production' ? false : true
}));
app.use(express.json());

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));
app.use('/api/timer', require('./routes/timerRoutes'));
app.use('/api/exams', require('./routes/examRoutes'));
app.use('/api/streak', require('./routes/streakRoutes'));

// Health check endpoint for uptime monitoring
app.get('/api/health', (req, res) => {
    res.json({
        status: 'alive',
        timestamp: new Date().toISOString(),
        message: '🏛 IAS Command is running!'
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`
  🏛  =============================================
  🏛  IAS COMMAND - Her Personal War Room
  🏛  Server running on port ${PORT}
  🏛  =============================================
  `);
});
