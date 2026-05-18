import { useState, useEffect } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { auth } from "../services/api";
import {
    User,
    Mail,
    Calendar,
    ActivitySquare,
    ShieldCheck,
    HeartPulse,
    UserX,
    AlertTriangle
} from "lucide-react";

const Profile = () => {
    const { role } = useOutletContext();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState("");
    const [editSpec, setEditSpec] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchProfileData();
    }, []);

    const fetchProfileData = async () => {
        try {
            const res = await auth.getProfile();
            setProfile(res.profile);
            setEditName(res.profile.name || "");
            setEditSpec(res.profile.specialization || "");
            setHistory(res.history);
        } catch (err) {
            console.error("Profile Fetch Error:", err);
            toast.error("Failed to load profile details");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await auth.updateProfile(editName, editSpec);
            toast.success("Profile Identity Updated");
            setIsEditing(false);
            fetchProfileData();
        } catch (err) {
            toast.error(err.message || "Failed to update profile");
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteAccount = async () => {
        const confirm = window.confirm("CRITICAL WARNING: This will permanently terminate your security identity and purge all associated medical data nodes from the framework. This action CANNOT be undone. Proceed with termination?");

        if (!confirm) return;

        setDeleting(true);
        try {
            await auth.deleteAccount();
            toast.success("Identity Node Terminated Successfully");
            localStorage.clear();
            navigate("/login");
        } catch (err) {
            toast.error(err.message || "Failed to terminate identity");
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "50vh" }}>
                <span className="loader" style={{ width: 40, height: 40, borderWidth: "4px" }} />
            </div>
        );
    }

    if (!profile) return null;

    return (
        <>
            <div className="page-header-premium animate-fade-in-scale">
                <div className="header-info">
                    <h1>User Profile</h1>
                    <p>Manage your identity and <span className="highlight-text">chronological activity trace</span>.</p>
                </div>
            </div>

            <div className="profile-grid animate-fade-in-scale" style={{ marginTop: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {/* Profile User Info Card */}
                    <div className="glass-pane dashboard-card-premium">
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                                <div className="profile-avatar-large" style={{ width: 64, height: 64, fontSize: "1.5rem", margin: 0, boxShadow: "0 0 20px rgba(79, 70, 229, 0.4)" }}>
                                    {profile.name ? profile.name.charAt(0).toUpperCase() : "U"}
                                </div>
                                <div>
                                    <h2 style={{ fontSize: "1.3rem", fontWeight: 700, margin: 0 }}>{profile.name}</h2>
                                    <span className={`premium-badge primary`} style={{ marginTop: "6px" }}>
                                        {role} NODE
                                    </span>
                                </div>
                            </div>
                            <button 
                                className="btn-secondary" 
                                style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
                                onClick={() => setIsEditing(!isEditing)}
                            >
                                {isEditing ? "Cancel" : "Edit Profile"}
                            </button>
                        </div>

                        {isEditing ? (
                             <form onSubmit={handleUpdateProfile} className="premium-form">
                                <div className="premium-form-group">
                                    <label className="premium-label">Full Name</label>
                                    <input 
                                        type="text" 
                                        className="premium-input" 
                                        value={editName} 
                                        onChange={(e) => setEditName(e.target.value)} 
                                        required 
                                    />
                                </div>
                                {role === 'DOCTOR' && (
                                    <div className="premium-form-group">
                                        <label className="premium-label">Specialization</label>
                                        <input 
                                            type="text" 
                                            className="premium-input" 
                                            value={editSpec} 
                                            onChange={(e) => setEditSpec(e.target.value)} 
                                            placeholder="e.g. Cardiology"
                                        />
                                    </div>
                                )}
                                <button type="submit" className="btn-primary" disabled={saving} style={{ marginTop: '0.5rem' }}>
                                    {saving ? <span className="loader" /> : "Save Changes"}
                                </button>
                             </form>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                    <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                                        <User size={18} />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600, letterSpacing: '0.05em' }}>System ID</div>
                                        <div style={{ fontWeight: 500, fontSize: '0.95rem' }}>{profile.id}</div>
                                    </div>
                                </div>

                                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                    <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                                        <Mail size={18} />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600, letterSpacing: '0.05em' }}>Registered Email</div>
                                        <div style={{ fontWeight: 500, fontSize: '0.95rem' }}>{profile.email}</div>
                                    </div>
                                </div>

                                {role === 'DOCTOR' && (
                                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                        <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success)' }}>
                                            <HeartPulse size={18} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600, letterSpacing: '0.05em' }}>Medical Specialization</div>
                                            <div style={{ fontWeight: 500, fontSize: '0.95rem' }}>{profile.specialization || "General Practice"}</div>
                                        </div>
                                    </div>
                                )}

                                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                    <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                                        <Calendar size={18} />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600, letterSpacing: '0.05em' }}>Account Creation</div>
                                        <div style={{ fontWeight: 500, fontSize: '0.95rem' }}>{new Date(profile.created_at).toLocaleDateString()} {new Date(profile.created_at).toLocaleTimeString()}</div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Security Actions Card */}
                    <div className="glass-pane dashboard-card-premium" style={{ border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--danger)' }}>
                            <ShieldCheck size={20} />
                            <h3 style={{ margin: 0 }}>Critical Security Controls</h3>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)', marginTop: '0.75rem', lineHeight: 1.5 }}>
                            Perform sensitive identity operations. Note that these actions are permanent and affect your entire medical node.
                        </p>
                        <div style={{ marginTop: '1.25rem' }}>
                            <button
                                className="btn-danger-outline"
                                style={{ width: '100%', justifyContent: 'center' }}
                                onClick={handleDeleteAccount}
                                disabled={deleting}
                            >
                                {deleting ? <span className="loader" /> : (
                                    <><UserX size={18} /> Terminate System Identity</>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* History Matrix */}
                <div className="glass-pane dashboard-card-premium" style={{ display: "flex", flexDirection: "column", minHeight: 400 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "0.5rem" }}>
                        <ActivitySquare size={20} color="var(--primary)" />
                        <h3 style={{ margin: 0 }}>Chronological History</h3>
                    </div>

                    <p style={{ color: "var(--text-sub)", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
                        {role === "PATIENT"
                            ? "Recent medical records deployed to the framework."
                            : "Recent patient records accessed securely."}
                    </p>

                    <div className="premium-table-container" style={{ flex: 1, overflowY: 'auto', maxHeight: '450px' }}>
                        <table className="premium-table">
                            <thead>
                                <tr>
                                    <th>Timestamp</th>
                                    <th>Record Classification</th>
                                    {role === "DOCTOR" && <th>Patient Node</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {history.length === 0 ? (
                                    <tr>
                                        <td colSpan={role === "DOCTOR" ? "3" : "2"} style={{ textAlign: "center", color: "var(--text-muted)", padding: "3rem" }}>
                                            No history trace detected.
                                        </td>
                                    </tr>
                                ) : (
                                    history.map((h, idx) => (
                                        <tr key={idx}>
                                            <td>
                                                <div style={{ color: "var(--text-main)", fontWeight: 600 }}>
                                                    {new Date(h.created_at).toLocaleDateString()}
                                                </div>
                                                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "2px" }}>
                                                    {new Date(h.created_at).toLocaleTimeString()}
                                                </div>
                                            </td>
                                            <td>
                                                <span className="premium-badge primary">
                                                    {h.record_type}
                                                </span>
                                            </td>
                                            {role === "DOCTOR" && (
                                                <td>
                                                    <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{h.patient_name || "Unknown"}</span>
                                                </td>
                                            )}
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Profile;
