const mongoose = require('mongoose');

const timerSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    startTime: {
        type: Date,
        default: null
    },
    totalElapsedTime: {
        type: Number,
        default: 0 // in milliseconds
    },
    isRunning: {
        type: Boolean,
        default: false
    },
    todayTotal: {
        type: Number,
        default: 0
    },
    lastResetDate: {
        type: String,
        default: () => new Date().toISOString().split('T')[0]
    }
}, { timestamps: true });

module.exports = mongoose.model('Timer', timerSchema);
