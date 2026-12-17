const Timer = require('../models/Timer');

// @desc    Get timer state
// @route   GET /api/timer
const getTimer = async (req, res) => {
    try {
        let timer = await Timer.findOne({ userId: req.user._id });

        if (!timer) {
            timer = await Timer.create({ userId: req.user._id });
        }

        // Check if day changed → reset daily timer
        const todayStr = new Date().toISOString().split('T')[0];
        if (timer.lastResetDate !== todayStr) {
            timer.todayTotal = 0;
            timer.totalElapsedTime = 0;
            timer.isRunning = false;
            timer.startTime = null;
            timer.lastResetDate = todayStr;
            await timer.save();
        }

        // Calculate current elapsed if running
        let currentElapsed = Math.max(0, timer.totalElapsedTime);
        if (timer.isRunning && timer.startTime) {
            currentElapsed += Math.max(0, Date.now() - new Date(timer.startTime).getTime());
        }

        res.json({
            ...timer.toObject(),
            currentElapsed
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Start timer
// @route   POST /api/timer/start
const startTimer = async (req, res) => {
    try {
        let timer = await Timer.findOne({ userId: req.user._id });

        if (!timer) {
            timer = await Timer.create({ userId: req.user._id });
        }

        if (!timer.isRunning) {
            timer.startTime = new Date();
            timer.isRunning = true;
            await timer.save();
        }

        let currentElapsed = timer.totalElapsedTime;
        if (timer.isRunning && timer.startTime) {
            currentElapsed += Math.max(0, Date.now() - new Date(timer.startTime).getTime());
        }

        res.json({
            ...timer.toObject(),
            currentElapsed
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Pause timer
// @route   POST /api/timer/pause
const pauseTimer = async (req, res) => {
    try {
        const timer = await Timer.findOne({ userId: req.user._id });

        if (!timer) {
            return res.status(404).json({ message: 'Timer not found' });
        }

        if (timer.isRunning && timer.startTime) {
            const elapsed = Math.max(0, Date.now() - new Date(timer.startTime).getTime());
            timer.totalElapsedTime += elapsed;
            timer.todayTotal += elapsed;
            timer.startTime = null;
            timer.isRunning = false;
            await timer.save();
        }

        res.json({
            ...timer.toObject(),
            currentElapsed: timer.totalElapsedTime
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Reset timer
// @route   POST /api/timer/reset
const resetTimer = async (req, res) => {
    try {
        const timer = await Timer.findOne({ userId: req.user._id });

        if (!timer) {
            return res.status(404).json({ message: 'Timer not found' });
        }

        timer.totalElapsedTime = 0;
        timer.startTime = null;
        timer.isRunning = false;
        await timer.save();

        res.json({
            ...timer.toObject(),
            currentElapsed: 0
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getTimer, startTimer, pauseTimer, resetTimer };
