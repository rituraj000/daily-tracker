import { useState, useEffect } from 'react';
import { getTaskStats, getCompletedTasks } from '../services/api';

const WeeklyStats = ({ refreshTrigger }) => {
    const [stats, setStats] = useState(null);
    const [showTasksModal, setShowTasksModal] = useState(false);
    const [completedTasks, setCompletedTasks] = useState([]);
    const [loadingTasks, setLoadingTasks] = useState(false);

    useEffect(() => {
        fetchStats();
    }, [refreshTrigger]);

    const fetchStats = async () => {
        try {
            const res = await getTaskStats();
            setStats(res.data);
        } catch (err) {
            console.error('Failed to fetch stats:', err);
        }
    };

    const handleShowTasks = async () => {
        setShowTasksModal(true);
        setLoadingTasks(true);
        try {
            const res = await getCompletedTasks();
            setCompletedTasks(res.data);
        } catch (err) {
            console.error('Failed to fetch completed tasks:', err);
        } finally {
            setLoadingTasks(false);
        }
    };

    if (!stats) {
        return (
            <div className="glass-card">
                <div className="card-header">
                    <h3><span className="icon">📊</span> Weekly Progress</h3>
                </div>
                <div className="empty-tasks">Loading stats...</div>
            </div>
        );
    }

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dailyEntries = Object.entries(stats.dailyStats);
    const maxTasks = Math.max(...dailyEntries.map(([, v]) => v.total), 1);

    return (
        <div className="glass-card full-width">
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3><span className="icon">📊</span> Weekly Progress</h3>
                <button
                    className="wait-success-btn"
                    style={{ padding: '6px 12px', fontSize: '13px', margin: 0 }}
                    onClick={handleShowTasks}
                >
                    Show all task
                </button>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-value">{stats.totalTasks}</div>
                    <div className="stat-label">Total Tasks</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{stats.completedTasks}</div>
                    <div className="stat-label">Completed</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{stats.completionRate}%</div>
                    <div className="stat-label">Success Rate</div>
                </div>
            </div>

            <div className="weekly-chart">
                {dailyEntries.map(([dateStr, data]) => {
                    const date = new Date(dateStr);
                    const dayName = dayNames[date.getDay()];
                    const heightPercent = maxTasks > 0 ? (data.completed / maxTasks) * 100 : 0;

                    return (
                        <div key={dateStr} className="chart-bar-wrapper">
                            <div className="chart-bar-track">
                                <div
                                    className="chart-bar"
                                    style={{ height: `${heightPercent}%` }}
                                    title={`${data.completed}/${data.total} completed`}
                                ></div>
                            </div>
                            <div className="chart-bar-label">{dayName}</div>
                        </div>
                    );
                })}
            </div>

            {/* Show all completed tasks Modal */}
            {showTasksModal && (
                <div className="celebration-overlay" onClick={() => setShowTasksModal(false)} style={{ zIndex: 1000, position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="success-modal glass-card" onClick={(e) => e.stopPropagation()} style={{ width: '90%', maxWidth: '500px', maxHeight: '80vh', display: 'flex', flexDirection: 'column', padding: '20px', borderRadius: '12px', background: 'var(--card-bg)' }}>
                        <h2 style={{ marginBottom: '16px', color: 'var(--text-main)', textAlign: 'center' }}>Completed Tasks</h2>
                        <div style={{ flex: 1, overflowY: 'auto', marginBottom: '16px' }}>
                            {loadingTasks ? (
                                <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>Loading...</p>
                            ) : completedTasks.length > 0 ? (
                                <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
                                    {completedTasks.map(task => (
                                        <li key={task._id} style={{
                                            padding: '12px',
                                            background: '#1a1a2e',
                                            borderRadius: '8px',
                                            marginBottom: '8px',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '4px',
                                            textAlign: 'left'
                                        }}>
                                            <span style={{ fontWeight: 'bold', color: '#ffffff' }}>✓ {task.title}</span>
                                            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>
                                                Subject: {task.subject} | Completed: {new Date(task.completedAt).toLocaleDateString()}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>No completed tasks found.</p>
                            )}
                        </div>
                        <button
                            className="wait-success-btn"
                            style={{ margin: '0 auto', display: 'block' }}
                            onClick={() => setShowTasksModal(false)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WeeklyStats;
