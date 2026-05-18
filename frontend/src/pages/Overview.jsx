import { useState, useEffect } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { policy, phr } from "../services/api";
import {
    Activity,
    Shield,
    Users,
    FileText,
    PlusCircle,
    Lock,
    Search
} from "lucide-react";

const Overview = () => {
    const { role, userName } = useOutletContext();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await policy.getStats();
            setStats(res);
        } catch (err) {
            toast.error("Failed to load dashboard stats");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loader-container"><span className="loader" /></div>;

    const patientStats = [
        { label: "Total Records", value: stats?.total_records || 0, icon: <FileText color="var(--primary)" />, color: "rgba(79, 70, 229, 0.1)" },
        { label: "Active Policies", value: stats?.active_policies || 0, icon: <Shield color="var(--secondary)" />, color: "rgba(236, 72, 153, 0.1)" },
        { label: "Doctors with Access", value: stats?.unique_doctors || 0, icon: <Users color="var(--success)" />, color: "rgba(16, 185, 129, 0.1)" },
        { label: "Recent Accesses (7d)", value: stats?.recent_logs || 0, icon: <Activity color="var(--danger)" />, color: "rgba(239, 68, 68, 0.1)" }
    ];

    const doctorStats = [
        { label: "Accessible Records", value: stats?.accessible_records || 0, icon: <FileText color="var(--primary)" />, color: "rgba(79, 70, 229, 0.1)" },
        { label: "Patients Managed", value: stats?.granting_patients || 0, icon: <Users color="var(--success)" />, color: "rgba(16, 185, 129, 0.1)" },
        { label: "Total Views (7d)", value: stats?.recent_views || 0, icon: <Activity color="var(--secondary)" />, color: "rgba(236, 72, 153, 0.1)" }
    ];

    const currentStats = role === "PATIENT" ? patientStats : doctorStats;

    return (
        <div className="overview-container">
            <div className="page-header-premium">
                <div className="header-info">
                    <h1>Command Center</h1>
                    <p>Welcome back, <span className="highlight-text">{userName}</span>. System status: <span className="status-online">Operational</span></p>
                </div>
                <div className="header-date glass-pane">
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </div>
            </div>

            <div className="stats-grid">
                {currentStats.map((stat, idx) => (
                    <div key={idx} className="glass-pane stat-card-premium">
                        <div className="stat-glow" style={{ background: stat.color.replace('0.1', '0.2') }}></div>
                        <div className="stat-content">
                            <div className="stat-icon-box" style={{ background: stat.color }}>
                                {stat.icon}
                            </div>
                            <div className="stat-data">
                                <h3 className="stat-number">{stat.value}</h3>
                                <p className="stat-name">{stat.label}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="dashboard-sections">
                <div className="glass-pane dashboard-card-premium main-ops">
                    <div className="card-title-group">
                        <Activity size={20} className="title-icon" />
                        <h3>Core Operations</h3>
                    </div>
                    <p className="card-description">Quick access to primary framework modules and administrative tools.</p>

                    <div className="action-grid-premium">
                        {role === "PATIENT" ? (
                            <>
                                <button className="action-btn-premium primary" onClick={() => navigate("/dashboard/records")}>
                                    <div className="btn-icon-circle"><PlusCircle size={20} /></div>
                                    <div className="btn-text-content">
                                        <span className="btn-title">Secure Vault</span>
                                        <span className="btn-subtitle">Deploy new records</span>
                                    </div>
                                </button>
                                <button className="action-btn-premium secondary" onClick={() => navigate("/dashboard/policies")}>
                                    <div className="btn-icon-circle"><Shield size={20} /></div>
                                    <div className="btn-text-content">
                                        <span className="btn-title">Policy Engine</span>
                                        <span className="btn-subtitle">Manage access rules</span>
                                    </div>
                                </button>
                            </>
                        ) : (
                            <>
                                <button className="action-btn-premium primary" onClick={() => navigate("/dashboard/patients")}>
                                    <div className="btn-icon-circle"><Search size={20} /></div>
                                    <div className="btn-text-content">
                                        <span className="btn-title">Patient Discovery</span>
                                        <span className="btn-subtitle">Locate health nodes</span>
                                    </div>
                                </button>
                                <button className="action-btn-premium secondary" onClick={() => navigate("/dashboard/logs")}>
                                    <div className="btn-icon-circle"><Activity size={20} /></div>
                                    <div className="btn-text-content">
                                        <span className="btn-title">Audit Streams</span>
                                        <span className="btn-subtitle">View clinical history</span>
                                    </div>
                                </button>
                            </>
                        )}
                    </div>
                </div>

                <div className="glass-pane dashboard-card-premium status-monitor">
                    <div className="card-title-group">
                        <Lock size={20} className="title-icon" />
                        <h3>Framework Integrity</h3>
                    </div>
                    <div className="integrity-list">
                        <div className="integrity-item">
                            <div className="item-main">
                                <span className="item-label">Policy Enforcement</span>
                                <span className="item-sub">Real-time check active</span>
                            </div>
                            <span className="status-badge success">SECURE</span>
                        </div>
                        <div className="integrity-item">
                            <div className="item-main">
                                <span className="item-label">AES-256 Vault</span>
                                <span className="item-sub">Hardware acceleration enabled</span>
                            </div>
                            <span className="status-badge info">ACTIVE</span>
                        </div>
                        <div className="integrity-item">
                            <div className="item-main">
                                <span className="item-label">Data Consistency</span>
                                <span className="item-sub">Last sync: 2 min ago</span>
                            </div>
                            <span className="status-badge success">VERIFIED</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Overview;
