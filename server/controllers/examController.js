const Exam = require('../models/Exam');

// @desc    Get all exams
// @route   GET /api/exams
const getExams = async (req, res) => {
    try {
        const exams = await Exam.find({ userId: req.user._id }).sort({ examDate: 1 });
        res.json(exams);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create exam
// @route   POST /api/exams
const createExam = async (req, res) => {
    try {
        const { examName, examDate, type } = req.body;

        const exam = await Exam.create({
            userId: req.user._id,
            examName,
            examDate,
            type
        });

        res.status(201).json(exam);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete exam
// @route   DELETE /api/exams/:id
const deleteExam = async (req, res) => {
    try {
        const exam = await Exam.findById(req.params.id);

        if (!exam) {
            return res.status(404).json({ message: 'Exam not found' });
        }

        if (exam.userId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await exam.deleteOne();
        res.json({ message: 'Exam removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getExams, createExam, deleteExam };
