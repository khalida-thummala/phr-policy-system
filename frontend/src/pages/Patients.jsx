import { useState, useEffect } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { policy, phr } from "../services/api";
import {
    Users,
    ChevronRight,
    Lock,
    Unlock,
    Activity,
    Calendar
} from "lucide-react";
const Patients = () => {
    const { role } = useOutletContext();
    const navigate = useNavigate();
    const [accessiblePolicies, setAccessiblePolicies] = useState([]);
    const [loading, setLoading] = useState(true);

    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        if (role === "DOCTOR") {
            fetchAccessiblePatients();
        }
    }, [role]);

    const fetchAccessiblePatients = async () => {
        setLoading(true);
        try {
            const res = await policy.getMyPolicies();
            setAccessiblePolicies(res.policies || []);
        } catch (err) {
            toast.error("Failed to fetch accessible patients");
        } finally {
            setLoading(false);
        }
    };


    if (role !== "DOCTOR") {
        return <div className="glass-pane dashboard-card"><h3>Access Denied</h3><p>Only verified clinical nodes can access patient discovery.</p></div>;
    }

    const filteredPolicies = accessiblePolicies.filter(p => 
        p.patient_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.patient_id.toString().includes(searchQuery)
    );

    return (
        <div className="patients-page animate-fade-in-scale">
            <div className="page-header-premium">
                <div className="header-info">
                    <h1>Clinical Discovery</h1>
                    <p>Search and manage <span className="highlight-text">patient data clusters</span> granted to your instance.</p>
                </div>
            </div>

            <div className="search-box-premium glass-pane">
                <Users size={20} className="search-icon" />
                <input 
                    type="text" 
                    placeholder="Search by Patient Name or ID Node..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {loading ? <div className="loader-container"><span className="loader" /></div> : (
                <div className="patients-grid-premium">
                    {filteredPolicies.length === 0 ? (
                        <div className="glass-pane empty-state-premium">
                            <div className="empty-icon-circle">
                                <Lock size={48} />
                            </div>
                            <h3>No Authorized Access Found</h3>
                            <p>You have not been granted access to any patient record clusters matching your search.</p>
                        </div>
                    ) : (
                        filteredPolicies.map((p, idx) => {
                            const isExpired = p.expires_at && new Date(p.expires_at) < new Date();
                            return (
                                <div key={idx} className={`glass-pane patient-card-premium ${isExpired ? 'expired' : ''}`}>
                                    <div className="card-top">
                                        <div className="user-profile">
                                            <div className="avatar-small">
                                                {p.patient_name?.charAt(0) || "P"}
                                            </div>
                                            <div className="user-details">
                                                <h4>{p.patient_name || "Anonymous Patient"}</h4>
                                                <span className="node-id">Node: #{p.patient_id}</span>
                                            </div>
                                        </div>
                                        <div className={`access-status ${isExpired ? 'locked' : 'unlocked'}`}>
                                            {isExpired ? <Lock size={14} /> : <Unlock size={14} />}
                                        </div>
                                    </div>

                                    <div className="card-middle">
                                        <div className="access-info-item">
                                            <span className="label">Classification</span>
                                            <span className="value premium-badge primary">{p.record_type}</span>
                                        </div>
                                        <div className="access-info-item">
                                            <span className="label">Valid Until</span>
                                            <span className="value">
                                                {p.expires_at ? new Date(p.expires_at).toLocaleDateString() : "Indefinite"}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="card-bottom-actions">
                                        <button
                                            className="btn-primary-outline"
                                            style={{ width: '100%' }}
                                            disabled={isExpired}
                                            onClick={() => navigate(`/dashboard/view-records?patient_id=${p.patient_id}&record_type=${p.record_type}`)}
                                        >
                                            Access Data Cluster <ChevronRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

        </div>
    );
};

export default Patients;
