import { useState, useEffect, useRef } from 'react';
import { getTimer, startTimer as startAPI, pauseTimer as pauseAPI, resetTimer as resetAPI, getTasks } from '../services/api';
import { formatTime } from '../utils/helpers';

const StudyTimer = ({ onEndSession }) => {
    const [elapsed, setElapsed] = useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const [serverData, setServerData] = useState(null);
    const intervalRef = useRef(null);
    const startTimeRef = useRef(null);
    const baseElapsedRef = useRef(0);
    const [showEndModal, setShowEndModal] = useState(false);
    const [endStats, setEndStats] = useState({ tasksCompleted: 0, totalTasks: 0, hours: '00', minutes: '00', allCompleted: false });

    useEffect(() => {
        fetchTimer();
        return () => clearInterval(intervalRef.current);
    }, []);

    const fetchTimer = async () => {
        try {
            const res = await getTimer();
            const data = res.data;
            setServerData(data);

            if (data.isRunning && data.startTime) {
                const baseMs = data.totalElapsedTime || 0;
                baseElapsedRef.current = baseMs;
                startTimeRef.current = new Date(data.startTime).getTime();
                setIsRunning(true);
                startLocalTick(baseMs, new Date(data.startTime).getTime());
            } else {
                setElapsed(data.totalElapsedTime || 0);
                setIsRunning(false);
            }
        } catch (err) {
            console.error('Failed to fetch timer:', err);
        }
    };

    const startLocalTick = (base, startMs) => {
        clearInterval(intervalRef.current);
        intervalRef.current = setInterval(() => {
            const now = Date.now();
            setElapsed(base + (now - startMs));
        }, 100);
    };

    const handleStart = async () => {
        try {
            const res = await startAPI();
            const data = res.data;
            const baseMs = data.totalElapsedTime || 0;
            baseElapsedRef.current = baseMs;
            startTimeRef.current = new Date(data.startTime).getTime();
            setIsRunning(true);
            startLocalTick(baseMs, new Date(data.startTime).getTime());
        } catch (err) {
            console.error('Failed to start timer:', err);
        }
    };

    const handlePause = async () => {
        try {
            clearInterval(intervalRef.current);
            const res = await pauseAPI();
            setElapsed(res.data.currentElapsed || 0);
            setIsRunning(false);
        } catch (err) {
            console.error('Failed to pause timer:', err);
        }
    };

    const handleReset = async () => {
        try {
            clearInterval(intervalRef.current);
            await resetAPI();
            setElapsed(0);
            setIsRunning(false);
        } catch (err) {
            console.error('Failed to reset timer:', err);
        }
    };

    const handleEndDay = async () => {
        try {
            // Pause timer if running
            if (isRunning) {
                clearInterval(intervalRef.current);
                const res = await pauseAPI();
                setElapsed(res.data.currentElapsed || 0);
                setIsRunning(false);
            }

            // Fetch tasks to check if all completed
            const res = await getTasks();
            const tasks = res.data;
            const tasksCompleted = tasks.filter(t => t.completed).length;
            const totalTasks = tasks.length;
            const allCompleted = totalTasks > 0 && tasksCompleted === totalTasks;

            const timeStr = formatTime(elapsed);

            setEndStats({
                tasksCompleted,
                totalTasks,
                hours: timeStr.hours,
                minutes: timeStr.minutes,
                allCompleted
            });

            setShowEndModal(true);
        } catch (err) {
            console.error('Failed to end day:', err);
        }
    };

    const handleEndOk = async () => {
        await handleReset();
        setShowEndModal(false);
        if (onEndSession) onEndSession();
    };

    const time = formatTime(elapsed);

    return (
        <div className="glass-card">
            <div className="card-header">
                <h3><span className="icon">⏱</span> Study Timer</h3>
            </div>

            <div className="timer-display">
                <div className="timer-digits">
                    <div className="timer-unit">
                        <div className={`digit ${isRunning ? 'running' : ''}`}>{time.hours}</div>
                        <div className="label">Hours</div>
                    </div>
                    <div className="timer-separator">:</div>
                    <div className="timer-unit">
                        <div className={`digit ${isRunning ? 'running' : ''}`}>{time.minutes}</div>
                        <div className="label">Minutes</div>
                    </div>
                    <div className="timer-separator">:</div>
                    <div className="timer-unit">
                        <div className={`digit ${isRunning ? 'running' : ''}`}>{time.seconds}</div>
                        <div className="label">Seconds</div>
                    </div>
                </div>

                <div className="timer-controls">
                    {!isRunning ? (
                        <button className="timer-btn start" onClick={handleStart} id="timer-start">
                            ▶ Start
                        </button>
                    ) : (
                        <button className="timer-btn pause" onClick={handlePause} id="timer-pause">
                            ⏸ Pause
                        </button>
                    )}
                    <button className="timer-btn reset" onClick={handleReset} id="timer-reset">
                        ↻ Reset
                    </button>
                    <button className="timer-btn end" onClick={handleEndDay} id="timer-end">
                        ⏹ End
                    </button>
                </div>

                <div className={`timer-status ${isRunning ? 'active' : ''}`}>
                    {isRunning ? '🟢 Timer Running — Stay Focused!' : '⏳ Waiting — Ready when you are'}
                </div>
            </div>

            {/* End Day Modal */}
            {showEndModal && (
                <div className="celebration-overlay" onClick={() => setShowEndModal(false)}>
                    <div className="end-day-modal glass-card" onClick={e => e.stopPropagation()}>
                        <div className="end-day-icon">{endStats.allCompleted ? '🎉' : '📊'}</div>
                        <h2>{endStats.allCompleted ? 'Hurrah! You have completed all tasks today! 🏆' : 'Day Summary 📝'}</h2>

                        <div className="end-day-stats">
                            <div className="end-stat-box">
                                <span className="stat-num">{endStats.tasksCompleted} / {endStats.totalTasks}</span>
                                <span className="stat-lbl">Tasks Completed</span>
                            </div>
                            <div className="end-stat-box">
                                <span className="stat-num">{endStats.hours}h {endStats.minutes}m</span>
                                <span className="stat-lbl">Time Studied</span>
                            </div>
                        </div>

                        {!endStats.allCompleted && endStats.totalTasks > 0 && (
                            <p className="end-warning">You haven't finished all tasks yet! But great effort today. 💪</p>
                        )}

                        <button className="end-ok-btn" onClick={handleEndOk}>
                            OK
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudyTimer;
