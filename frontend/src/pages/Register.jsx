import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { auth } from "../services/api";

const Register = () => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("PATIENT");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await auth.register(name, email, password, role);
            
            // Explicitly clear localstorage just in case there are ghost tokens
            localStorage.clear();
            
            toast.success("Registration successful, please login.");
            navigate("/login");
        } catch (err) {
            toast.error(err.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="glass-pane auth-card">
                <h2 className="auth-title">System Enrollment</h2>
                <p className="auth-subtitle">Create a node account on the secure framework layer.</p>

                <form onSubmit={handleRegister}>
                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="Dr. Gregory House"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="user@system.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Security Key</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="••••••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Node Privilege Role</label>
                        <select
                            className="form-select"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                        >
                            <option value="PATIENT">Patient Profile</option>
                            <option value="DOCTOR">Doctor Specialization</option>
                            <option value="ADMIN">System Administrator</option>
                        </select>
                    </div>

                    <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: "1rem" }} disabled={loading}>
                        {loading ? <span className="loader" /> : "Deploy Identity Registration"}
                    </button>
                </form>

                <p style={{ textAlign: "center", marginTop: "1.5rem", color: "var(--text-sub)", fontSize: "0.9rem" }}>
                    Returning identity? <Link to="/login" style={{ color: "var(--primary)", fontWeight: "500" }}>Login Instead</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
