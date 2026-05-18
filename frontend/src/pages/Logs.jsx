import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import { policy } from "../services/api";
import {
    ActivitySquare,
    RefreshCcw,
    Search,
    User,
    Shield,
    XCircle,
    CheckCircle2,
    Trash2,
    DatabaseZap
} from "lucide-react";

const Logs = () => {
    const { role } = useOutletContext();
    const [allLogs, setAllLogs] = useState([]);
    const [filteredLogs, setFilteredLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchLogs();
    }, []);

    useEffect(() => {
        filterLogs();
    }, [searchTerm, allLogs]);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const res = await policy.getLogs();
            setAllLogs(res.logs || []);
        } catch (err) {
            toast.error("Failed to fetch access logs");
        } finally {
            setLoading(false);
        }
    };

    const handleClearAll = async () => {
        if (!window.confirm("CRITICAL: Are you sure you want to purge all security audit trails? This action is immutable.")) return;

        try {
            await policy.clearLogs();
            toast.success("Security audit logs purged from node");
            setAllLogs([]);
        } catch (err) {
            toast.error(err.message || "Failed to purge logs");
        }
    };

    const handleDeleteLog = async (id) => {
        try {
            await policy.deleteLog(id);
            setAllLogs(prev => prev.filter(l => l.id !== id));
            toast.success("Audit event removed");
        } catch (err) {
            toast.error("Failed to remove audit event");
        }
    };

    const filterLogs = () => {
        let filtered = allLogs;
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = allLogs.filter(l =>
                (l.doctor_name || l.patient_name || "").toLowerCase().includes(term) ||
                (l.record_type || "").toLowerCase().includes(term) ||
                (l.status || "").toLowerCase().includes(term)
            );
        }
        setFilteredLogs(filtered);
    };

    return (
        <div className="logs-page animate-fade-in-scale">
            <div className="page-header-premium">
                <div className="header-info">
                    <h1>Security Audit Chain</h1>
                    <p>Complete immutable trace of all <span className="highlight-text">internal data requests</span> and framework overrides.</p>
                </div>
                <div className="header-actions">
                    <button className="btn-secondary" onClick={fetchLogs} disabled={loading}>
                        <RefreshCcw size={16} className={loading ? 'spin' : ''} /> Synchronize
                    </button>
                    <button className="btn-danger-outline" onClick={handleClearAll}>
                        <DatabaseZap size={16} /> Purge Trail
                    </button>
                </div>
            </div>

            <div className="glass-pane info-card-premium" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--primary)' }}>
                <div style={{ display: 'flex', gap: '15px' }}>
                    <Shield size={24} color="var(--primary)" style={{ flexShrink: 0 }} />
                    <div>
                        <h4 style={{ margin: '0 0 5px 0' }}>Framework Transparency</h4>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-sub)' }}>
                            Audit logs represent the <strong style={{ color: 'var(--text-main)' }}>immutable source of truth</strong> for all data access events. 
                            Each entry records the requester node, the target data cluster, and whether the access was granted by a 
                            standing policy or an emergency override.
                        </p>
                    </div>
                </div>
            </div>

            <div className="search-box-premium glass-pane" style={{ marginBottom: '2rem' }}>
                <Search size={20} className="search-icon" />
                <input
                    type="text"
                    placeholder={`Search audit logs by ${role === 'PATIENT' ? 'doctor' : 'patient'}, classification, or status...`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="premium-table-container glass-pane">
                <table className="premium-table">
                    <thead>
                        <tr>
                            <th>Timestamp</th>
                            <th>Event Type</th>
                            <th>{role === 'PATIENT' ? 'Requester Node' : 'Target Node'}</th>
                            <th>Classification</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem' }}><span className="loader" /></td></tr>
                        ) : filteredLogs.length === 0 ? (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                                    <Shield size={48} style={{ opacity: 0.1, marginBottom: '1rem' }} />
                                    <p>No security audit events detected in the current cluster.</p>
                                </td>
                            </tr>
                        ) : (
                            filteredLogs.map((l) => (
                                <tr key={l.id} className={l.access_type === 'EMERGENCY' ? 'emergency-row' : ''}>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{new Date(l.accessed_at).toLocaleDateString()}</div>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(l.accessed_at).toLocaleTimeString()}</div>
                                    </td>
                                    <td>
                                        {l.access_type === 'EMERGENCY' ? (
                                            <span className="premium-badge danger">
                                                <ActivitySquare size={12} /> OVERRIDE
                                            </span>
                                        ) : (
                                            <span className="premium-badge primary">REGULAR</span>
                                        )}
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div className="avatar-micro">
                                                <User size={12} />
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 600 }}>{l.entity_name || "Unknown"}</div>
                                                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Node: #{role === 'PATIENT' ? l.doctor_id : l.patient_id}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="premium-badge primary">{l.record_type}</span>
                                        {l.justification && (
                                            <div className="log-justification" title={l.justification}>
                                                "{l.justification.substring(0, 30)}..."
                                            </div>
                                        )}
                                    </td>
                                    <td>
                                        {l.status === 'GRANTED' ? (
                                            <span className="premium-badge success">
                                                <CheckCircle2 size={12} /> GRANTED
                                            </span>
                                        ) : (
                                            <span className="premium-badge danger">
                                                <XCircle size={12} /> BLOCKED
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Logs;
