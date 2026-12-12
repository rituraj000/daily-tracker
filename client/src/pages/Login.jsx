import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(email, password);
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Try again.');
        }
        setLoading(false);
    };

    return (
        <div className="login-page">
            <div className="login-bg-effects">
                <div className="orb"></div>
                <div className="orb"></div>
                <div className="orb"></div>
            </div>

            <div className="login-container">
                <div className="login-card">
                    <div className="login-emblem">
                        <div className="emblem-icon">🏛</div>
                        <h1>IFS Command</h1>
                        <p>Her Personal War Room</p>
                    </div>

                    {error && <div className="login-error">{error}</div>}

                    <form className="login-form" onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                placeholder="warrior@ifs.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                id="login-email"
                            />
                        </div>

                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                id="login-password"
                            />
                        </div>

                        <button
                            type="submit"
                            className="login-btn"
                            disabled={loading}
                            id="login-submit"
                        >
                            {loading ? 'Entering War Room...' : 'Enter War Room'}
                        </button>
                    </form>

                    <div className="login-footer">
                        This dashboard was built for the Girl who will clear UPSC.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
