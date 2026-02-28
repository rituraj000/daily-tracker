import { useState, useEffect } from 'react';
import { getExams, createExam, deleteExam } from '../services/api';
import { getCountdown } from '../utils/helpers';

const ExamCountdown = () => {
    const [exams, setExams] = useState([]);
    const [examName, setExamName] = useState('');
    const [examDate, setExamDate] = useState('');
    const [examType, setExamType] = useState('UPSC Prelims');
    const [showForm, setShowForm] = useState(false);
    const [countdowns, setCountdowns] = useState({});

    const types = ['UPSC Prelims', 'UPSC Mains', 'State PSC', 'SSC', 'Interview', 'Other'];

    useEffect(() => {
        fetchExams();
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            const newCountdowns = {};
            exams.forEach(exam => {
                newCountdowns[exam._id] = getCountdown(exam.examDate);
            });
            setCountdowns(newCountdowns);
        }, 1000);

        return () => clearInterval(interval);
    }, [exams]);

    const fetchExams = async () => {
        try {
            const res = await getExams();
            setExams(res.data);
        } catch (err) {
            console.error('Failed to fetch exams:', err);
        }
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!examName.trim() || !examDate) return;

        try {
            const res = await createExam({ examName: examName.trim(), examDate, type: examType });
            setExams([...exams, res.data]);
            setExamName('');
            setExamDate('');
            setShowForm(false);
        } catch (err) {
            console.error('Failed to add exam:', err);
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteExam(id);
            setExams(exams.filter(e => e._id !== id));
        } catch (err) {
            console.error('Failed to delete exam:', err);
        }
    };

    return (
        <div className="glass-card">
            <div className="card-header">
                <h3><span className="icon">📅</span> Exam Countdown</h3>
                <button
                    className="add-task-btn"
                    onClick={() => setShowForm(!showForm)}
                    style={{ padding: '8px 14px', fontSize: '12px' }}
                    id="toggle-exam-form"
                >
                    {showForm ? '✕ Cancel' : '+ Add Exam'}
                </button>
            </div>

            {showForm && (
                <form className="add-exam-form" onSubmit={handleAdd}>
                    <input
                        type="text"
                        placeholder="Exam Name"
                        value={examName}
                        onChange={(e) => setExamName(e.target.value)}
                        id="exam-name-input"
                    />
                    <input
                        type="date"
                        value={examDate}
                        onChange={(e) => setExamDate(e.target.value)}
                        id="exam-date-input"
                    />
                    <select value={examType} onChange={(e) => setExamType(e.target.value)} id="exam-type-select">
                        {types.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <button type="submit" className="add-exam-btn" id="add-exam-btn">Add</button>
                </form>
            )}

            <div className="exam-cards">
                {exams.length === 0 ? (
                    <div className="empty-tasks">
                        <span className="empty-icon">🎯</span>
                        <p>No exams added yet. Set your targets!</p>
                    </div>
                ) : (
                    exams.map(exam => {
                        const cd = countdowns[exam._id] || getCountdown(exam.examDate);
                        return (
                            <div key={exam._id} className="exam-card">
                                <div className="exam-info">
                                    <h4>🔥 {exam.examName}</h4>
                                    <span className="exam-type">{exam.type}</span>
                                </div>
                                <div className="exam-countdown-display">
                                    {cd.expired ? (
                                        <span style={{ color: 'var(--danger)', fontWeight: 600 }}>Exam Day! 🎯</span>
                                    ) : (
                                        <>
                                            <div className="countdown-unit">
                                                <div className="num">{cd.days}</div>
                                                <div className="lbl">Days</div>
                                            </div>
                                            <div className="countdown-unit">
                                                <div className="num">{cd.hours}</div>
                                                <div className="lbl">Hrs</div>
                                            </div>
                                            <div className="countdown-unit">
                                                <div className="num">{cd.minutes}</div>
                                                <div className="lbl">Min</div>
                                            </div>
                                            <div className="countdown-unit">
                                                <div className="num">{cd.seconds}</div>
                                                <div className="lbl">Sec</div>
                                            </div>
                                        </>
                                    )}
                                    <button
                                        className="exam-delete-btn"
                                        onClick={() => handleDelete(exam._id)}
                                        id={`exam-delete-${exam._id}`}
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default ExamCountdown;
