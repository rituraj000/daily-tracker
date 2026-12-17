const Task = require('../models/Task');
const Streak = require('../models/Streak');
const DAY_IN_MS = 24 * 60 * 60 * 1000;

const dateKey = (date) => date.toISOString().slice(0, 10);

const parseDateInput = (value) => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return null;
    }

    const date = new Date(`${value}T00:00:00.000Z`);
    return Number.isNaN(date.getTime()) || dateKey(date) !== value ? null : date;
};

const formatShortDate = (date) => new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
}).format(date);

const createStatsBuckets = (startDate, endExclusive, granularity) => {
    const startTime = startDate.getTime();
    const endTime = endExclusive.getTime();
    const currentDay = new Date();
    currentDay.setUTCHours(0, 0, 0, 0);
    let cursor = granularity === 'month'
        ? new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), 1))
        : new Date(startDate);
    const buckets = [];

    while (cursor < endExclusive) {
        const next = granularity === 'day'
            ? new Date(cursor.getTime() + DAY_IN_MS)
            : granularity === 'week'
                ? new Date(cursor.getTime() + (7 * DAY_IN_MS))
                : new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 1));
        const bucketStart = new Date(Math.max(startTime, cursor.getTime()));
        const bucketEnd = new Date(Math.min(endTime, next.getTime()));
        let label;
        let key;

        if (granularity === 'day') {
            label = new Intl.DateTimeFormat('en', {
                weekday: 'short',
                day: 'numeric',
                timeZone: 'UTC'
            }).format(bucketStart);
            key = dateKey(bucketStart);
        } else if (granularity === 'week') {
            label = `${formatShortDate(bucketStart)}-${formatShortDate(new Date(bucketEnd.getTime() - DAY_IN_MS))}`;
            key = `week-${buckets.length}`;
        } else {
            label = new Intl.DateTimeFormat('en', {
                month: 'short',
                timeZone: 'UTC'
            }).format(cursor);
            key = `${cursor.getUTCFullYear()}-${String(cursor.getUTCMonth() + 1).padStart(2, '0')}`;
        }

        buckets.push({
            key,
            label,
            total: 0,
            completed: 0,
            isCurrent: currentDay >= bucketStart && currentDay < bucketEnd
        });
        cursor = next;
    }

    return buckets;
};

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
        const period = req.query.period || 'weekly';
        if (!['weekly', 'monthly', 'yearly', 'custom'].includes(period)) {
            return res.status(400).json({ message: 'Invalid stats period' });
        }

        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        let startDate;
        let endDate = today;
        let granularity;

        if (period === 'weekly') {
            startDate = new Date(today.getTime() - (6 * DAY_IN_MS));
            granularity = 'day';
        } else if (period === 'monthly') {
            startDate = new Date(today.getTime() - (29 * DAY_IN_MS));
            granularity = 'week';
        } else if (period === 'yearly') {
            startDate = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 11, 1));
            granularity = 'month';
        } else {
            startDate = parseDateInput(req.query.from);
            endDate = parseDateInput(req.query.to);

            if (!startDate || !endDate) {
                return res.status(400).json({ message: 'Provide valid from and to dates' });
            }
            if (startDate > endDate) {
                return res.status(400).json({ message: 'The from date must be on or before the to date' });
            }
            if (endDate > today) {
                return res.status(400).json({ message: 'The to date cannot be in the future' });
            }

            const rangeDays = Math.floor((endDate.getTime() - startDate.getTime()) / DAY_IN_MS) + 1;
            granularity = rangeDays <= 31 ? 'day' : rangeDays <= 180 ? 'week' : 'month';
        }

        const endExclusive = new Date(endDate.getTime() + DAY_IN_MS);
        const tasks = await Task.find({
            userId: req.user._id,
            createdAt: { $gte: startDate, $lt: endExclusive }
        });

        const chartData = createStatsBuckets(startDate, endExclusive, granularity);
        const bucketsByKey = new Map(chartData.map((bucket, index) => [bucket.key, { bucket, index }]));
        const dailyStats = {};
        if (granularity === 'day') {
            chartData.forEach((bucket) => {
                dailyStats[bucket.key] = { total: 0, completed: 0 };
            });
        }
        const subjectStats = {};
        tasks.forEach((task) => {
            const taskDate = new Date(task.createdAt);
            taskDate.setUTCHours(0, 0, 0, 0);
            const taskDateKey = dateKey(taskDate);
            const bucketKey = granularity === 'day'
                ? taskDateKey
                : granularity === 'week'
                    ? `week-${Math.floor((taskDate.getTime() - startDate.getTime()) / (7 * DAY_IN_MS))}`
                    : `${taskDate.getUTCFullYear()}-${String(taskDate.getUTCMonth() + 1).padStart(2, '0')}`;
            const entry = bucketsByKey.get(bucketKey);
            if (!entry) {
                return;
            }

            const subject = task.subject || 'General';
            const completedCount = task.completed ? 1 : 0;
            entry.bucket.total += 1;
            entry.bucket.completed += completedCount;

            if (!dailyStats[taskDateKey]) {
                dailyStats[taskDateKey] = { total: 0, completed: 0 };
            }
            dailyStats[taskDateKey].total += 1;
            dailyStats[taskDateKey].completed += completedCount;

            if (!subjectStats[subject]) {
                subjectStats[subject] = { total: 0, completed: 0 };
            }
            subjectStats[subject].total += 1;
            subjectStats[subject].completed += completedCount;
        });

        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(task => task.completed).length;

        res.json({
            period,
            range: { from: dateKey(startDate), to: dateKey(endDate) },
            totalTasks,
            completedTasks,
            completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
            chartData,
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
