import { useState, useEffect } from 'react';
import { getTasks, createTask, updateTask, deleteTask } from '../services/api';
import { subjectColors } from '../utils/helpers';

const TaskManager = ({ onAllCompleted, onTaskChange }) => {
    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState('');
    const [subject, setSubject] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const res = await getTasks();
            setTasks(res.data);
        } catch (err) {
            console.error('Failed to fetch tasks:', err);
        }
        setLoading(false);
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        try {
            const res = await createTask({ title: title.trim(), subject: subject.trim() || 'General' });
            setTasks([res.data, ...tasks]);
            setTitle('');
            setSubject('');
            if (onTaskChange) onTaskChange();
        } catch (err) {
            console.error('Failed to add task:', err);
        }
    };

    const handleToggle = async (id) => {
        try {
            const res = await updateTask(id);
            setTasks(tasks.map(t => t._id === id ? res.data.task : t));
            if (res.data.allCompleted) {
                onAllCompleted();
            }
            if (onTaskChange) onTaskChange();
        } catch (err) {
            console.error('Failed to toggle task:', err);
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteTask(id);
            setTasks(tasks.filter(t => t._id !== id));
            if (onTaskChange) onTaskChange();
        } catch (err) {
            console.error('Failed to delete task:', err);
        }
    };

    const completedCount = tasks.filter(t => t.completed).length;
    const totalCount = tasks.length;
    const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return (
        <div className="glass-card">
            <div className="card-header">
                <h3><span className="icon">📝</span> Today's Tasks</h3>
            </div>

            {totalCount > 0 && (
                <div className="task-progress">
                    <div className="progress-text">
                        <span>{completedCount}/{totalCount} completed</span>
                        <span>{progressPercent}%</span>
                    </div>
                    <div className="progress-bar-bg">
                        <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }}></div>
                    </div>
                </div>
            )}

            <form className="task-input-row" onSubmit={handleAdd}>
                <input
                    type="text"
                    placeholder="Add a new task..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    id="task-input"
                />
                <input
                    type="text"
                    placeholder="Enter subject..."
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    id="task-subject"
                    style={{ minWidth: '120px' }}
                />
                <button type="submit" className="add-task-btn" id="add-task-btn">+ Add</button>
            </form>

            <div className="task-list">
                {loading ? (
                    <div className="empty-tasks">Loading tasks...</div>
                ) : tasks.length === 0 ? (
                    <div className="empty-tasks">
                        <span className="empty-icon">📋</span>
                        <p>No tasks for today. Add your first mission!</p>
                    </div>
                ) : (
                    tasks.map(task => {
                        const sc = subjectColors[task.subject] || subjectColors['Polity'];
                        return (
                            <div key={task._id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                                <button
                                    className={`task-checkbox ${task.completed ? 'checked' : ''}`}
                                    onClick={() => handleToggle(task._id)}
                                    id={`task-toggle-${task._id}`}
                                >
                                    {task.completed ? '✓' : ''}
                                </button>
                                <div className="task-info">
                                    <div className="task-title">{task.title}</div>
                                    <span
                                        className="task-subject"
                                        style={{
                                            background: sc.bg,
                                            color: sc.text,
                                            border: `1px solid ${sc.border}`
                                        }}
                                    >
                                        {task.subject}
                                    </span>
                                </div>
                                <button
                                    className="task-delete"
                                    onClick={() => handleDelete(task._id)}
                                    id={`task-delete-${task._id}`}
                                >
                                    ✕
                                </button>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default TaskManager;
