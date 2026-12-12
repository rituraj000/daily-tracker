import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import TaskManager from '../components/TaskManager';
import StudyTimer from '../components/StudyTimer';
import ExamCountdown from '../components/ExamCountdown';
import WeeklyStats from '../components/WeeklyStats';
import CelebrationModal from '../components/CelebrationModal';
import { getStreak as getStreakAPI } from '../services/api';
import { getGreeting, getRandomQuote } from '../utils/helpers';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [streak, setStreak] = useState(null);
    const [showCelebration, setShowCelebration] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [quote] = useState(getRandomQuote());
    const greeting = getGreeting();
    const displayName = user?.name?.replace(/\bIAS\b/gi, 'IFS') || 'Future IFS Officer';

    // Personal photos from public folder
    const heroPhoto = user?.photo || '/Dream.jpeg';
    const profilePhoto = user?.photo || '/WhatsApp Image 2026-02-27 at 8.22.55 PM.jpeg';

    const [refreshTrigger, setRefreshTrigger] = useState(0);

    useEffect(() => {
        fetchStreak();
    }, []);

    const fetchStreak = async () => {
        try {
            const res = await getStreakAPI();
            setStreak(res.data);
        } catch (err) {
            console.error('Failed to fetch streak:', err);
        }
    };

    const triggerRefresh = () => {
        setRefreshTrigger(prev => prev + 1);
        fetchStreak();
    };

    const handleAllCompleted = () => {
        setShowCelebration(true);
        triggerRefresh();
    };

    return (
        <div className="dashboard">
            {/* Header */}
            <header className="dashboard-header">
                <div className="header-left">
                    <div className="brand-icon">🏛</div>
                    <h2>IFS</h2>
                </div>

                <div className="header-right">
                    {streak && streak.currentStreak > 0 && (
                        <div className="streak-badge">
                            <span className="fire">🔥</span>
                            <span>{streak.currentStreak} Day Streak</span>
                        </div>
                    )}

                    <div className="profile-section">
                        <div className="profile-avatar">
                            <img src={profilePhoto} alt={user?.name ? displayName : 'Profile'} />
                        </div>
                        <span className="profile-name">{displayName}</span>
                    </div>

                    <button
                        className="wait-success-btn"
                        onClick={() => setShowSuccessModal(true)}
                    >
                        Waiting For Your Success ✨
                    </button>

                    <button className="logout-btn" onClick={logout} id="logout-btn">
                        Logout
                    </button>
                </div>
            </header>

            {/* Motivational Heading */}
            <div style={{
                textAlign: 'center',
                padding: '15px 20px',
                fontSize: 'clamp(0.9rem, 4vw, 1.1rem)',
                fontWeight: '600',
                color: 'var(--text-main)',
                fontStyle: 'italic',
                letterSpacing: '0.5px',
                background: 'rgba(255, 215, 0, 0.1)',
                borderBottom: '1px solid rgba(255, 215, 0, 0.2)',
                wordWrap: 'break-word',
                width: '100%'
            }}>
                "Agar Tmse Nahi hoga tho kisi sa nahi hoga -- Raaj"
            </div>

            {/* Hero / Welcome Section */}
            <section className="hero-section">
                <div className="hero-content">
                    <div className="hero-greeting">
                        <span>{greeting.emoji}</span>
                        <span>{greeting.message}</span>
                    </div>
                    <h1>
                        Welcome back, <span>{displayName}</span>
                    </h1>
                    <p className="hero-tagline">
                        This dashboard was built for the  who Girl will clear UPSC.
                        Your target: <strong>{user?.targetExam || 'UPSC 2026'}</strong>
                    </p>
                    <div className="hero-quote">
                        "{quote}"
                    </div>
                </div>

                <div className="hero-photo">
                    <img src={heroPhoto} alt="Future IFS Officer" />
                </div>
            </section>

            {/* Dashboard Grid */}
            <div className="dashboard-grid">
                <ExamCountdown />
                <StudyTimer onEndSession={triggerRefresh} />
                <TaskManager onAllCompleted={handleAllCompleted} onTaskChange={triggerRefresh} />
                <WeeklyStats refreshTrigger={refreshTrigger} />
            </div>

            {/* Motivation Footer */}
            <div className="motivation-footer">
                <div className="motivation-card">
                    <div className="quote-text">
                        "{quote}"
                    </div>
                    <div className="quote-footer">— IFS Command • Her Personal War Room</div>
                </div>
            </div>

            {/* Celebration Modal */}
            {showCelebration && (
                <CelebrationModal onClose={() => setShowCelebration(false)} />
            )}

            {/* Success Modal */}
            {showSuccessModal && (
                <div className="celebration-overlay" onClick={() => setShowSuccessModal(false)}>
                    <div className="success-modal" onClick={(e) => e.stopPropagation()}>
                        <h2>Waiting For Your Success ✨</h2>
                        <div className="success-photos-grid">
                            <img src="/Always with you.jpeg" alt="Always with you" className="success-photo" />
                        </div>
                        <button className="celebration-close" onClick={() => setShowSuccessModal(false)}>
                            Keep Going
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;

