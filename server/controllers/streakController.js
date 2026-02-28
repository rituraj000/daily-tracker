const Streak = require('../models/Streak');

// @desc    Get streak
// @route   GET /api/streak
const getStreak = async (req, res) => {
    try {
        let streak = await Streak.findOne({ userId: req.user._id });

        if (!streak) {
            streak = await Streak.create({ userId: req.user._id });
        }

        // Check if streak is broken (no completion yesterday or today)
        const todayStr = new Date().toISOString().split('T')[0];
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (
            streak.lastCompletedDate &&
            streak.lastCompletedDate !== todayStr &&
            streak.lastCompletedDate !== yesterdayStr
        ) {
            streak.currentStreak = 0;
            await streak.save();
        }

        res.json(streak);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getStreak };
