import { useState, useEffect } from "react";
import { useLocation, useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import { phr, API_BASE_URL } from "../services/api";
import RecordChat from "../components/RecordChat";
import {
    FileText,
    Download,
    ChevronLeft,
    ShieldCheck,
    Clock,
    MessageSquare,
    Info,
    X
} from "lucide-react";

const PatientRecordsView = () => {
    const { role, userName } = useOutletContext();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const patientId = queryParams.get("patient_id");
    const recordType = queryParams.get("record_type");

    const [recordBundle, setRecordBundle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedRecord, setSelectedRecord] = useState(null);

    useEffect(() => {
        if (patientId) {
            fetchPatientRecords();
        }
    }, [patientId, recordType]);

    const fetchPatientRecords = async () => {
        setLoading(true);
        try {
            const res = await phr.view(patientId, recordType);
            setRecordBundle(res);
        } catch (err) {
            toast.error(err.message || "Access Violation Detected");
        } finally {
            setLoading(false);
        }
    };

    if (role !== "DOCTOR") {
        return <div className="glass-pane dashboard-card"><h3>Unauthorized</h3><p>Only clinical peers can view shared nodes.</p></div>;
    }

    return (
        <div className="view-records-page">
            <div className="page-header-premium">
                <div className="header-info">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', cursor: 'pointer', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600 }} onClick={() => window.history.back()}>
                        <ChevronLeft size={16} /> Returns to Discovery
                    </div>
                    <h1>{recordType || 'Patient'} Record Chain</h1>
                    <p>Viewing authorized data cluster for <span className="highlight-text">Patient #{patientId}</span></p>
                </div>
                <div className="header-actions">
                    <div className="glass-pane status-badge-large" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0.75rem 1.25rem', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                        <ShieldCheck size={20} color="var(--success)" />
                        <span style={{ fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.05em' }}>POLICY VERIFIED</span>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="loader-container-full">
                    <div className="premium-loader"></div>
                    <p style={{ marginTop: '1.5rem', color: 'var(--text-muted)', fontWeight: 500 }}>Decrypting Clinical Data Cluster...</p>
                </div>
            ) : (
                <div className="fhir-bundle animate-fade-in-scale">
                    <div className="bundle-meta-grid">
                        <div className="glass-pane meta-card-premium">
                            <span className="meta-label">Resource Type</span>
                            <h3 className="meta-value">{recordBundle?.resourceType}</h3>
                        </div>
                        <div className="glass-pane meta-card-premium">
                            <span className="meta-label">Total Observations</span>
                            <h3 className="meta-value">{recordBundle?.total}</h3>
                        </div>
                        <div className="glass-pane meta-card-premium">
                            <span className="meta-label">Data Subject</span>
                            <h3 className="meta-value">Patient/{patientId}</h3>
                        </div>
                        <div className="glass-pane meta-card-premium">
                            <span className="meta-label">Security Clearance</span>
                            <h3 className="meta-value" style={{ color: 'var(--success)' }}>AUTHORIZED</h3>
                        </div>
                    </div>

                    <div className="records-grid-premium">
                        {!recordBundle || !recordBundle.entry || recordBundle.entry.length === 0 ? (
                            <div className="glass-pane empty-state-premium">
                                <Info size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                                <h3>No Observations Found</h3>
                                <p>This data cluster appears to be empty or access was restricted by the policy engine.</p>
                            </div>
                        ) : (
                            recordBundle.entry.map((item, idx) => (
                                <div key={idx} className="glass-pane record-card-premium">
                                    <div className="record-card-inner">
                                        <div className="card-header-top">
                                            <span className="premium-badge primary">{item.resource.code.text}</span>
                                            <span className="record-date-premium">{new Date(item.resource.issued).toLocaleDateString()}</span>
                                        </div>

                                        <div className="card-main-content" onClick={() => setSelectedRecord({
                                            id: item.resource.id,
                                            record_type: item.resource.code.text,
                                            description: item.resource.description,
                                            created_at: item.resource.issued,
                                            data: item.resource.valueString
                                        })}>
                                            <div className="file-icon-box">
                                                <FileText size={28} />
                                            </div>
                                            <div className="file-info">
                                                <h4>Reference #{item.resource.id}</h4>
                                                <p className="file-desc-preview">{item.resource.description || "No clinical description provided."}</p>
                                            </div>
                                        </div>

                                        <div className="card-footer-actions">
                                            <div className="footer-left">
                                                <div className="interaction-count" onClick={() => setSelectedRecord({
                                                    id: item.resource.id,
                                                    record_type: item.resource.code.text,
                                                    description: item.resource.description,
                                                    created_at: item.resource.issued,
                                                    data: item.resource.valueString
                                                })}>
                                                    <MessageSquare size={14} />
                                                    <span>Discussion</span>
                                                </div>
                                            </div>
                                            <div className="footer-right">
                                                {item.resource.valueString?.fileUrl && (
                                                    <a
                                                        href={`${API_BASE_URL}/phr/records/${item.resource.id}/file?token=${localStorage.getItem('token')}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="action-icon-btn"
                                                        title="Download Diagnostic Report"
                                                    >
                                                        <Download size={18} />
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* Detail & Chat Modal for Doctor */}
            {selectedRecord && (
                <div className="modal-overlay">
                    <div className="modal-content large animate-fade-in-scale">
                        <div className="modal-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div className="premium-badge primary">{selectedRecord.record_type}</div>
                                <h3 style={{ margin: 0 }}>Consultation Node #{selectedRecord.id}</h3>
                            </div>
                            <button className="icon-btn-premium" onClick={() => setSelectedRecord(null)} aria-label="Close modal">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="modal-grid-2">
                                <div className="record-details-section">
                                    <div className="premium-form-group">
                                        <label className="premium-label"><Info size={14} /> Clinical Context</label>
                                        <div className="description-box" style={{ background: 'rgba(0,0,0,0.1)' }}>
                                            {selectedRecord.description || "No description provided."}
                                        </div>
                                    </div>

                                    <div className="premium-form-group">
                                        <label className="premium-label">Resource Metadata</label>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-sub)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <span>Issued: {new Date(selectedRecord.created_at).toLocaleString()}</span>
                                            <span>Patient Node: #{patientId}</span>
                                            <span>Security Level: DECENTRALIZED_VALIDATED</span>
                                        </div>
                                    </div>

                                    <div style={{ marginTop: 'auto' }}>
                                        <a
                                            href={`${API_BASE_URL}/phr/records/${selectedRecord.id}/file?token=${localStorage.getItem('token')}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="btn-primary"
                                            style={{ width: '100%', textDecoration: 'none', justifyContent: 'center' }}
                                        >
                                            <Download size={18} /> Download Diagnostic Blob
                                        </a>
                                    </div>
                                </div>

                                <div className="chat-section-premium">
                                    <RecordChat
                                        recordId={selectedRecord.id}
                                        currentUserId={parseInt(localStorage.getItem("userId"))}
                                        currentUserName={userName}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PatientRecordsView;
