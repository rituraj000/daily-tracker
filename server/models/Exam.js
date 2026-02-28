const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    examName: {
        type: String,
        required: true
    },
    examDate: {
        type: Date,
        required: true
    },
    type: {
        type: String,
        enum: ['UPSC Prelims', 'UPSC Mains', 'State PSC', 'SSC', 'Interview', 'Other'],
        default: 'UPSC Prelims'
    }
}, { timestamps: true });

module.exports = mongoose.model('Exam', examSchema);
