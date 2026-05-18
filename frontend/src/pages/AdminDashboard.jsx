import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import { admin } from "../services/api";
import {
    Users,
    Activity,
    ShieldAlert,
    Database,
    Search,
    UserCheck,
    UserX
} from "lucide-react";

const AdminDashboard = () => {
    const { role } = useOutletContext();
    const [stats, setStats] = useState(null);
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (role === 'ADMIN') {
            fetchData();
            
            // Seamless background polling for real-time vibe
            const intervalId = setInterval(() => {
                fetchData(false);
            }, 2500);
            return () => clearInterval(intervalId);
        }
    }, [role]);

    const fetchData = async (showLoader = true) => {
        if (showLoader) setLoading(true);
        try {
            const [statsRes, usersRes] = await Promise.all([
                admin.getStats(),
                admin.getUsers()
            ]);
            setStats(statsRes);
            setPatients(usersRes.patients || []);
            setDoctors(usersRes.doctors || []);
        } catch (err) {
            if (showLoader) toast.error("Failed to connect to Admin Matrix");
        } finally {
            if (showLoader) setLoading(false);
        }
    };

    if (role !== "ADMIN") {
        return (
            <div className="glass-pane dashboard-card" style={{ maxWidth: 500 }}>
                <h3 style={{ color: "var(--danger)" }}><ShieldAlert /> Security Alert</h3>
                <p>Your current clearance level is insufficient to access the Administrative Matrix.</p>
            </div>
        );
    }

    return (
        <div className="admin-page animate-fade-in-scale">
            <div className="page-header-premium">
                <div className="header-info">
                    <h1>Administrative Matrix</h1>
                    <p>Real-time oversight of the <span className="highlight-text">PHR Framework</span> ecosystem.</p>
                </div>
                <div className="header-date glass-pane">
                    <Database size={16} color="var(--primary)" />
                    <span>Live Telemetry Active</span>
                </div>
            </div>

            {loading ? <div className="loader-container"><span className="loader" /></div> : (
                <>
                    <div className="stats-grid" style={{ marginBottom: '2.5rem' }}>
                        <div className="glass-pane stat-card-premium">
                            <div className="stat-glow" style={{ background: 'rgba(16, 185, 129, 0.2)' }}></div>
                            <div className="stat-content">
                                <div className="stat-icon-box" style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                                    <Users color="var(--success)" size={24} />
                                </div>
                                <div className="stat-data">
                                    <h3 className="stat-number">{stats?.total_patients || 0}</h3>
                                    <p className="stat-name">Active Patients</p>
                                </div>
                            </div>
                        </div>
                        <div className="glass-pane stat-card-premium">
                            <div className="stat-glow" style={{ background: 'rgba(56, 189, 248, 0.2)' }}></div>
                            <div className="stat-content">
                                <div className="stat-icon-box" style={{ background: 'rgba(56, 189, 248, 0.1)' }}>
                                    <UserCheck color="#38bdf8" size={24} />
                                </div>
                                <div className="stat-data">
                                    <h3 className="stat-number">{stats?.total_doctors || 0}</h3>
                                    <p className="stat-name">Verified Doctors</p>
                                </div>
                            </div>
                        </div>
                        <div className="glass-pane stat-card-premium">
                            <div className="stat-glow" style={{ background: 'rgba(236, 72, 153, 0.2)' }}></div>
                            <div className="stat-content">
                                <div className="stat-icon-box" style={{ background: 'rgba(236, 72, 153, 0.1)' }}>
                                    <Database color="var(--secondary)" size={24} />
                                </div>
                                <div className="stat-data">
                                    <h3 className="stat-number">{stats?.total_records || 0}</h3>
                                    <p className="stat-name">Encrypted Records</p>
                                </div>
                            </div>
                        </div>
                        <div className="glass-pane stat-card-premium">
                            <div className="stat-glow" style={{ background: 'rgba(99, 102, 241, 0.2)' }}></div>
                            <div className="stat-content">
                                <div className="stat-icon-box" style={{ background: 'rgba(99, 102, 241, 0.1)' }}>
                                    <Activity color="var(--primary)" size={24} />
                                </div>
                                <div className="stat-data">
                                    <h3 className="stat-number">{stats?.total_policies || 0}</h3>
                                    <p className="stat-name">Active Policies</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="dashboard-sections" style={{ gridTemplateColumns: '1fr 1fr' }}>
                        {/* Patients List */}
                        <div className="glass-pane dashboard-card-premium">
                            <div className="card-title-group">
                                <Users size={20} className="title-icon" />
                                <h3>Registered Patients</h3>
                            </div>
                            <div className="premium-table-container" style={{ maxHeight: '400px', overflowY: 'auto', marginTop: '1rem' }}>
                                <table className="premium-table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Joined Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {patients.length === 0 ? (
                                            <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>No patients detected.</td></tr>
                                        ) : patients.map(p => (
                                            <tr key={p.id}>
                                                <td><span className="premium-badge">#{p.id}</span></td>
                                                <td style={{ fontWeight: 600 }}>{p.name}</td>
                                                <td style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>{p.email}</td>
                                                <td style={{ fontSize: '0.8rem' }}>{new Date(p.created_at).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Doctors List */}
                        <div className="glass-pane dashboard-card-premium">
                            <div className="card-title-group">
                                <UserCheck size={20} className="title-icon" />
                                <h3>Verified Personnel</h3>
                            </div>
                            <div className="premium-table-container" style={{ maxHeight: '400px', overflowY: 'auto', marginTop: '1rem' }}>
                                <table className="premium-table">
                                    <thead>
                                        <tr>
                                            <th>Dr. Name</th>
                                            <th>Specialization</th>
                                            <th>Joined Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {doctors.length === 0 ? (
                                            <tr><td colSpan="3" style={{ textAlign: 'center', padding: '2rem' }}>No doctors detected.</td></tr>
                                        ) : doctors.map(d => (
                                            <tr key={d.id}>
                                                <td>
                                                    <div style={{ fontWeight: 600 }}>Dr. {d.name}</div>
                                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{d.email}</div>
                                                </td>
                                                <td><span className="premium-badge primary">{d.specialization || 'General'}</span></td>
                                                <td style={{ fontSize: '0.8rem' }}>{new Date(d.created_at).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default AdminDashboard;
