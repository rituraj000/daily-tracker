const Task = require('../models/Task');
const Streak = require('../models/Streak');

// @desc    Get today's tasks
// @route   GET /api/tasks
const getTasks = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const tasks = await Task.find({
            userId: req.user._id,
            createdAt: { $gte: today, $lt: tomorrow }
        }).sort({ createdAt: -1 });

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create a task
// @route   POST /api/tasks
const createTask = async (req, res) => {
    try {
        const { title, subject } = req.body;

        const task = await Task.create({
            userId: req.user._id,
            title,
            subject
        });

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update a task (toggle complete)
// @route   PATCH /api/tasks/:id
const updateTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.userId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        task.completed = !task.completed;
        task.completedAt = task.completed ? new Date() : null;
        await task.save();

        // Check if all tasks are completed today → update streak
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const todayTasks = await Task.find({
            userId: req.user._id,
            createdAt: { $gte: today, $lt: tomorrow }
        });

        const allCompleted = todayTasks.length > 0 && todayTasks.every(t => t.completed);

        if (allCompleted) {
            const todayStr = new Date().toISOString().split('T')[0];
            let streak = await Streak.findOne({ userId: req.user._id });

            if (!streak) {
                streak = await Streak.create({
                    userId: req.user._id,
                    currentStreak: 1,
                    longestStreak: 1,
                    lastCompletedDate: todayStr,
                    totalDaysCompleted: 1
                });
            } else if (streak.lastCompletedDate !== todayStr) {
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayStr = yesterday.toISOString().split('T')[0];

                if (streak.lastCompletedDate === yesterdayStr) {
                    streak.currentStreak += 1;
                } else {
                    streak.currentStreak = 1;
                }

                streak.lastCompletedDate = todayStr;
                streak.totalDaysCompleted += 1;
                if (streak.currentStreak > streak.longestStreak) {
                    streak.longestStreak = streak.currentStreak;
                }
                await streak.save();
            }
        }

        res.json({ task, allCompleted });
    } catch (error) {
        console.error('Update task error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.userId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await task.deleteOne();
        res.json({ message: 'Task removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get task stats
// @route   GET /api/tasks/stats
const getTaskStats = async (req, res) => {
    try {
        const now = new Date();
        const weekAgo = new Date(now);
        weekAgo.setDate(weekAgo.getDate() - 7);

        const weeklyTasks = await Task.find({
            userId: req.user._id,
            createdAt: { $gte: weekAgo }
        });

        const totalTasks = weeklyTasks.length;
        const completedTasks = weeklyTasks.filter(t => t.completed).length;

        // Group by day
        const dailyStats = {};
        for (let i = 6; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            dailyStats[dateStr] = { total: 0, completed: 0 };
        }

        weeklyTasks.forEach(task => {
            const dateStr = task.createdAt.toISOString().split('T')[0];
            if (dailyStats[dateStr]) {
                dailyStats[dateStr].total += 1;
                if (task.completed) dailyStats[dateStr].completed += 1;
            }
        });

        // Subject distribution
        const subjectStats = {};
        weeklyTasks.forEach(task => {
            if (!subjectStats[task.subject]) {
                subjectStats[task.subject] = { total: 0, completed: 0 };
            }
            subjectStats[task.subject].total += 1;
            if (task.completed) subjectStats[task.subject].completed += 1;
        });

        res.json({
            totalTasks,
            completedTasks,
            completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
            dailyStats,
            subjectStats
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all completed tasks
// @route   GET /api/tasks/completed
const getCompletedTasks = async (req, res) => {
    try {
        const tasks = await Task.find({
            userId: req.user._id,
            completed: true
        }).sort({ completedAt: -1, createdAt: -1 });

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getTasks, createTask, updateTask, deleteTask, getTaskStats, getCompletedTasks };
