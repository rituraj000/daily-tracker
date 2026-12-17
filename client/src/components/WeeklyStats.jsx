import { useState, useEffect } from 'react';
import { getTaskStats, getCompletedTasks } from '../services/api';

const toDateInputValue = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const getDefaultDateRange = () => {
    const to = new Date();
    to.setHours(0, 0, 0, 0);
    const from = new Date(to);
    from.setDate(from.getDate() - 6);
    return { from: toDateInputValue(from), to: toDateInputValue(to) };
};

const WeeklyStats = ({ refreshTrigger }) => {
    const [stats, setStats] = useState(null);
    const [period, setPeriod] = useState('weekly');
    const [customRange, setCustomRange] = useState(getDefaultDateRange);
    const [appliedRange, setAppliedRange] = useState(null);
    const [loadingStats, setLoadingStats] = useState(true);
    const [statsError, setStatsError] = useState('');
    const [showTasksModal, setShowTasksModal] = useState(false);
    const [completedTasks, setCompletedTasks] = useState([]);
    const [loadingTasks, setLoadingTasks] = useState(false);

    useEffect(() => {
        if (period === 'custom' && !appliedRange) return undefined;

        let isCurrentRequest = true;
        const fetchStats = async () => {
            setLoadingStats(true);
            setStatsError('');
            try {
                const params = period === 'custom'
                    ? { period, ...appliedRange }
                    : { period };
                const res = await getTaskStats(params);
                if (isCurrentRequest) setStats(res.data);
            } catch (err) {
                console.error('Failed to fetch stats:', err);
                if (isCurrentRequest) {
                    setStatsError(err.response?.data?.message || 'Unable to load progress data.');
                }
            } finally {
                if (isCurrentRequest) setLoadingStats(false);
            }
        }

        fetchStats();
        return () => {
            isCurrentRequest = false;
        };
    }, [refreshTrigger, period, appliedRange]);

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

    const periodLabels = {
        weekly: 'Weekly Progress',
        monthly: 'Monthly Progress',
        yearly: 'Yearly Progress',
        custom: 'Custom Range Progress'
    };
    const chartData = stats?.chartData || [];
    const maxTasks = Math.max(...chartData.map(bucket => bucket.total), 1);
    const today = toDateInputValue(new Date());
    const validCustomRange = customRange.from
        && customRange.to
        && customRange.from <= customRange.to
        && customRange.to <= today;

    return (
        <div className="glass-card full-width">
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3><span className="icon">📊</span> {periodLabels[period]}</h3>
                <button
                    className="wait-success-btn"
                    style={{ padding: '6px 12px', fontSize: '13px', margin: 0 }}
                    onClick={handleShowTasks}
                >
                    Show all task
                </button>
            </div>

            <div className="progress-toolbar">
                <div className="progress-periods" role="group" aria-label="Progress time period">
                    {Object.entries({
                        weekly: 'Weekly',
                        monthly: 'Monthly',
                        yearly: 'Yearly',
                        custom: 'Custom range'
                    }).map(([value, label]) => (
                        <button
                            key={value}
                            type="button"
                            className={`progress-period ${period === value ? 'active' : ''}`}
                            aria-pressed={period === value}
                            onClick={() => {
                                setPeriod(value);
                                if (value === 'custom') setAppliedRange({ ...customRange });
                            }}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {period === 'custom' && (
                    <form
                        className="progress-date-range"
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (validCustomRange) setAppliedRange({ ...customRange });
                        }}
                    >
                        <label>
                            From
                            <input
                                type="date"
                                value={customRange.from}
                                max={today}
                                onChange={(event) => setCustomRange({ ...customRange, from: event.target.value })}
                            />
                        </label>
                        <label>
                            To
                            <input
                                type="date"
                                value={customRange.to}
                                min={customRange.from}
                                max={today}
                                onChange={(event) => setCustomRange({ ...customRange, to: event.target.value })}
                            />
                        </label>
                        <button type="submit" className="progress-apply-btn" disabled={!validCustomRange}>
                            Apply
                        </button>
                    </form>
                )}
            </div>

            {loadingStats && <p className="stats-loading" role="status">Updating progress...</p>}
            {statsError && <p className="stats-error" role="alert">{statsError}</p>}

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-value">{stats?.totalTasks ?? 0}</div>
                    <div className="stat-label">Total Tasks</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{stats?.completedTasks ?? 0}</div>
                    <div className="stat-label">Completed</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{stats?.completionRate ?? 0}%</div>
                    <div className="stat-label">Success Rate</div>
                </div>
            </div>

            {stats?.range && (
                <p className="stats-range">Showing {stats.range.from} through {stats.range.to}</p>
            )}
            {stats?.totalTasks === 0 && !loadingStats && (
                <p className="chart-empty">No tasks in this time range yet.</p>
            )}
            <div className="chart-legend" aria-hidden="true">
                <span><i className="chart-legend-total"></i>Total tasks</span>
                <span><i className="chart-legend-completed"></i>Completed</span>
            </div>
            <div className="weekly-chart" role="img" aria-label={`${periodLabels[period]} task totals and completions`}>
                {chartData.map((bucket) => {
                    const totalHeight = (bucket.total / maxTasks) * 100;
                    const completedHeight = bucket.total > 0 ? (bucket.completed / bucket.total) * 100 : 0;

                    return (
                        <div key={bucket.key} className={`chart-bar-wrapper ${bucket.isCurrent ? 'current' : ''}`} aria-label={`${bucket.label}: ${bucket.completed} of ${bucket.total} completed`}>
                            <div className="chart-bar-count">{bucket.completed}/{bucket.total}</div>
                            <div className="chart-bar-track">
                                <div className="chart-bar-total" style={{ height: `${totalHeight}%` }}>
                                    <div className="chart-bar" style={{ height: `${completedHeight}%` }}></div>
                                </div>
                            </div>
                            <div className="chart-bar-label">{bucket.label}</div>
                        </div>
                    );
                })}
            </div>

            {/* Show all completed tasks Modal */}
            {showTasksModal && (
                <div className="celebration-overlay" onClick={() => setShowTasksModal(false)} style={{ zIndex: 1000, position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="success-modal glass-card" onClick={(e) => e.stopPropagation()} style={{ width: '90%', maxWidth: '500px', maxHeight: '80vh', display: 'flex', flexDirection: 'column', padding: '20px', borderRadius: '12px', background: 'var(--glass-bg)' }}>
                        <h2 style={{ marginBottom: '16px', color: 'var(--navy)', textAlign: 'center' }}>Completed Tasks</h2>
                        <div style={{ flex: 1, overflowY: 'auto', marginBottom: '16px' }}>
                            {loadingTasks ? (
                                <p style={{ color: 'var(--white-dim)', textAlign: 'center' }}>Loading...</p>
                            ) : completedTasks.length > 0 ? (
                                <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
                                    {completedTasks.map(task => (
                                        <li key={task._id} style={{
                                            padding: '12px',
                                            background: 'var(--navy-light)',
                                            borderRadius: '8px',
                                            marginBottom: '8px',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '4px',
                                            textAlign: 'left'
                                        }}>
                                            <span style={{ fontWeight: 'bold', color: 'var(--navy)' }}>✓ {task.title}</span>
                                            <span style={{ fontSize: '12px', color: 'var(--white-dim)' }}>
                                                Subject: {task.subject} | Completed: {new Date(task.completedAt).toLocaleDateString()}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p style={{ color: 'var(--white-dim)', textAlign: 'center' }}>No completed tasks found.</p>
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
