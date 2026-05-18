import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { auth } from "../services/api";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await auth.login(email, password);

            localStorage.setItem('token', res.token);
            localStorage.setItem('role', res.role);
            localStorage.setItem('userId', res.id);
            localStorage.setItem('userName', res.name);

            toast.success("Login successful!");
            navigate("/dashboard");
        } catch (err) {
            toast.error(err.message || "Invalid credentials");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="glass-pane auth-card">
                <h2 className="auth-title">Secure Login</h2>
                <p className="auth-subtitle">Welcome back. Enter your credentials to access the PHR policy system.</p>

                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="email">Email Interface</label>
                        <input
                            type="email"
                            id="email"
                            className="form-input"
                            placeholder="patient@system.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label" htmlFor="password">Security Key</label>
                        <input
                            type="password"
                            id="password"
                            className="form-input"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: "1rem" }} disabled={loading}>
                        {loading ? <span className="loader" /> : "Authenticate Identity"}
                    </button>
                </form>

                <p style={{ textAlign: "center", marginTop: "1.5rem", color: "var(--text-sub)", fontSize: "0.9rem" }}>
                    Unregistered node? <Link to="/register" style={{ color: "var(--primary)", fontWeight: "500" }}>Initialize Registration Profile</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
