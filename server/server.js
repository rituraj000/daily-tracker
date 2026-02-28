const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/db');

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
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

// Seed default user endpoint
app.post('/api/seed', async (req, res) => {
    try {
        const User = require('./models/User');
        const existing = await User.findOne({ email: 'warrior@ias.com' });
        if (existing) {
            return res.json({ message: 'User already exists', user: { email: existing.email, name: existing.name } });
        }

        const user = await User.create({
            name: 'Future IAS Officer',
            email: 'warrior@ias.com',
            password: '123456',
            targetExam: 'UPSC 2026'
        });

        res.status(201).json({
            message: 'Default user created!',
            user: { email: user.email, name: user.name }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../client/dist')));

    app.get('*', (req, res) => {
        res.sendFile(path.resolve(__dirname, '../client/dist', 'index.html'));
    });
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`
  🏛  =============================================
  🏛  IAS COMMAND - Her Personal War Room
  🏛  Server running on port ${PORT}
  🏛  =============================================
  `);
});
