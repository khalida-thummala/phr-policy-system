import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import { policy, auth } from "../services/api";
import {
    Shield,
    Plus,
    Clock,
    Trash2,
    CheckCircle2,
    Calendar,
    UserCircle
} from "lucide-react";

const Policies = () => {
    const { role } = useOutletContext();
    const [policies, setPolicies] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);

    // Form State
    const [doctorId, setDoctorId] = useState("");
    const [recordType, setRecordType] = useState("");
    const [permission, setPermission] = useState("READ");
    const [expiresAt, setExpiresAt] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (role === "PATIENT") {
            fetchInitialData();
        }
    }, [role]);

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            const [policyRes, doctorRes] = await Promise.all([
                policy.getMyPolicies(),
                auth.getDoctors()
            ]);
            setPolicies(policyRes.policies || []);
            setDoctors(doctorRes.doctors || []);
        } catch (err) {
            toast.error("Failed to fetch framework data");
        } finally {
            setLoading(false);
        }
    };

    const fetchPolicies = async () => {
        try {
            const res = await policy.getMyPolicies();
            setPolicies(res.policies || []);
        } catch (err) {
            toast.error("Failed to refresh policies");
        }
    };

    const handleUpdatePolicy = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await policy.update(doctorId, recordType, permission, expiresAt);
            toast.success("Policy rule deployed effectively");
            setDoctorId("");
            setRecordType("");
            setExpiresAt("");
            fetchPolicies();
        } catch (err) {
            toast.error(err.message || "Failed to update policy");
        } finally {
            setSubmitting(false);
        }
    };

    const handleRevoke = async (policyItem) => {
        try {
            if (policyItem.id) {
                await policy.deletePolicy(policyItem.id);
            } else {
                await policy.update(policyItem.doctor_id, policyItem.record_type, "NONE", null);
            }
            toast.success("Access revoked successfully");
            fetchPolicies();
        } catch (err) {
            toast.error("Failed to revoke access");
        }
    };

    if (role !== "PATIENT") {
        return (
            <div className="glass-pane dashboard-card" style={{ maxWidth: 500 }}>
                <h3 style={{ color: "var(--danger)" }}>Access Denied</h3>
                <p>Only patients can configure policy rules.</p>
            </div>
        );
    }

    return (
        <div className="policies-page animate-fade-in-scale">
            <div className="page-header-premium">
                <div className="header-info">
                    <h1>Policy Engine</h1>
                    <p>Grant, modify, or revoke <span className="highlight-text">access permissions</span> for your health records node.</p>
                </div>
                <div className="header-date glass-pane">
                    <Shield size={16} color="var(--primary)" />
                    <span>Security Layer 4 Active</span>
                </div>
            </div>

            <div className="dashboard-sections">
                <div className="glass-pane dashboard-card-premium">
                    <div className="card-title-group">
                        <Plus size={20} className="title-icon" />
                        <h3>Deploy New Rule</h3>
                    </div>
                    <p className="card-description">Configure specific access policies for authorized clinical personnel.</p>

                    <form onSubmit={handleUpdatePolicy} className="premium-form">
                        <div className="premium-form-group">
                            <label className="premium-label"><UserCircle size={14} /> Doctor Node Selection</label>
                            <select
                                className="premium-select"
                                value={doctorId}
                                onChange={(e) => setDoctorId(e.target.value)}
                                required
                            >
                                <option value="">Select Doctor From Network</option>
                                {doctors.map(doc => (
                                    <option key={doc.id} value={doc.id}>
                                        {doc.name} (Verified)
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="premium-form-group">
                            <label className="premium-label">Record Classification</label>
                            <select className="premium-select" value={recordType} onChange={(e) => setRecordType(e.target.value)} required>
                                <option value="">Select Category</option>
                                <option value="LAB">Laboratory Reports</option>
                                <option value="XRAY">Radiology Imaging</option>
                                <option value="SCAN">Digital Scans (MRI/CT)</option>
                                <option value="PRESCRIPTION">Medical Prescriptions</option>
                                <option value="OTHER">Miscellaneous Docs</option>
                            </select>
                        </div>
                        <div className="grid-cols-2" style={{ gap: '1rem' }}>
                            <div className="premium-form-group">
                                <label className="premium-label">Permission Policy</label>
                                <select className="premium-select" value={permission} onChange={(e) => setPermission(e.target.value)}>
                                    <option value="READ">GRANT READ</option>
                                    <option value="NONE">EXPLICIT DENY</option>
                                </select>
                            </div>
                            <div className="premium-form-group">
                                <label className="premium-label">Access Expiry</label>
                                <input
                                    type="datetime-local"
                                    className="premium-input"
                                    value={expiresAt}
                                    onChange={(e) => setExpiresAt(e.target.value)}
                                />
                            </div>
                        </div>
                        <button type="submit" className="btn-primary" disabled={submitting} style={{ width: "100%", marginTop: "0.5rem" }}>
                            {submitting ? <span className="loader" /> : (
                                <><Shield size={18} /> Update Framework Policy</>
                            )}
                        </button>
                    </form>
                </div>

                <div className="glass-pane dashboard-card-premium">
                    <div className="card-title-group" style={{ justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <CheckCircle2 size={20} className="title-icon" color="var(--success)" />
                            <h3>Active Rule Matrix</h3>
                        </div>
                        <button className="btn-secondary" onClick={fetchPolicies} style={{ padding: "0.4rem 0.8rem", fontSize: "0.75rem" }}>Sync Node</button>
                    </div>

                    <div className="premium-table-container" style={{ marginTop: '1rem' }}>
                        <table className="premium-table">
                            <thead>
                                <tr>
                                    <th>Personnel</th>
                                    <th>Class</th>
                                    <th>Status</th>
                                    <th>Op</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="4" style={{ textAlign: 'center' }}><span className="loader" /></td></tr>
                                ) : policies.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" style={{ textAlign: "center", color: "var(--text-sub)", padding: '3rem' }}>
                                            <Shield size={32} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                                            <p>No active security rules detected.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    policies.map((p, idx) => {
                                        const isExpired = p.expires_at && new Date(p.expires_at) < new Date();
                                        return (
                                            <tr key={idx}>
                                                <td>
                                                    <div style={{ fontWeight: 600 }}>Dr. {p.doctor_name || "Unknown"}</div>
                                                    <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>#{p.doctor_id}</div>
                                                </td>
                                                <td><span className="premium-badge primary">{p.record_type}</span></td>
                                                <td>
                                                    {p.permission === 'READ' ? (
                                                        isExpired ? (
                                                            <span className="premium-badge danger">EXPIRED</span>
                                                        ) : (
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                                <span className="premium-badge success">ACTIVE</span>
                                                                {p.expires_at && (
                                                                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                                        <Clock size={10} /> {new Date(p.expires_at).toLocaleDateString()}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )
                                                    ) : (
                                                        <span className="premium-badge danger">DENIED</span>
                                                    )}
                                                </td>
                                                <td>
                                                    {p.permission === 'READ' && (
                                                        <button
                                                            className="btn-icon btn-danger-text"
                                                            onClick={() => handleRevoke(p)}
                                                            title="Purge Rule"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Policies;
