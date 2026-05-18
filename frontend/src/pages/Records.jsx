import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import { phr, API_BASE_URL } from "../services/api";
import RecordChat from "../components/RecordChat";
import {
    Plus,
    Trash2,
    Download,
    FileText,
    Filter,
    UploadCloud,
    Shield,
    MessageSquare,
    Info,
    X
} from "lucide-react";

const Records = () => {
    const { role, userName } = useOutletContext();
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [category, setCategory] = useState("ALL");

    // Upload Modal State
    const [showUpload, setShowUpload] = useState(false);
    const [recordType, setRecordType] = useState("");
    const [description, setDescription] = useState("");
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    // Detail Modal State
    const [selectedRecord, setSelectedRecord] = useState(null);

    useEffect(() => {
        if (role === 'PATIENT') fetchRecords();
    }, [category]);

    const fetchRecords = async () => {
        setLoading(true);
        try {
            const res = await phr.getMyRecords(category);
            setRecords(res.records || []);
        } catch (err) {
            toast.error("Failed to fetch records");
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        setUploading(true);
        const formData = new FormData();
        formData.append("record_type", recordType);
        formData.append("description", description);
        formData.append("report", file);

        try {
            await phr.add(formData);
            toast.success("Record uploaded and encrypted successfully!");
            setShowUpload(false);
            setRecordType("");
            setDescription("");
            setFile(null);
            fetchRecords();
        } catch (err) {
            toast.error(err.message || "Upload failed");
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this encrypted record? This cannot be undone.")) return;
        try {
            await phr.delete(id);
            toast.success("Record purged from framework.");
            fetchRecords();
            if (selectedRecord?.id === id) setSelectedRecord(null);
        } catch (err) {
            toast.error("Failed to delete record");
        }
    };

    if (role !== 'PATIENT') {
        return <div className="glass-pane dashboard-card"><h3>Access Error</h3><p>Only record owners can manage their vault.</p></div>;
    }

    return (
        <div className="records-page animate-fade-in-scale">
            <div className="page-header-premium">
                <div className="header-info">
                    <h1>Health Vault</h1>
                    <p>Manage your <span className="highlight-text">secure encrypted</span> health documentation repository.</p>
                </div>
                <button className="btn-primary" onClick={() => setShowUpload(true)}>
                    <Plus size={18} /> Add New Entry
                </button>
            </div>

            <div className="filter-bar-premium glass-pane">
                <div className="filter-label">
                    <Filter size={18} color="var(--primary)" />
                    <span>Filter Matrix:</span>
                </div>
                <div className="filter-chips">
                    {["ALL", "LAB", "XRAY", "PRESCRIPTION", "SCAN", "OTHER"].map(cat => (
                        <button
                            key={cat}
                            className={`chip ${category === cat ? 'active' : ''}`}
                            onClick={() => setCategory(cat)}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? <div className="loader-container"><span className="loader" /></div> : (
                <div className="records-grid-premium">
                    {records.length === 0 ? (
                        <div className="glass-pane empty-state-premium">
                            <div className="empty-icon-circle">
                                <FileText size={48} />
                            </div>
                            <h3>No records detected</h3>
                            <p>Upload files to build your secure health timeline in category "{category}".</p>
                        </div>
                    ) : records.map(record => (
                        <div key={record.id} className="glass-pane record-card-premium">
                            <div className="record-card-inner">
                                <div className="card-header-top">
                                    <span className="premium-badge primary">{record.record_type}</span>
                                    <span className="record-date-premium">{new Date(record.created_at).toLocaleDateString()}</span>
                                </div>

                                <div className="card-main-content" onClick={() => setSelectedRecord(record)}>
                                    <div className="file-icon-box">
                                        <FileText size={28} />
                                    </div>
                                    <div className="file-info">
                                        <h4>Reference #{record.id}</h4>
                                        <p className="file-desc-preview">{record.description || "No description provided."}</p>
                                    </div>
                                </div>

                                <div className="card-footer-actions">
                                    <div className="footer-left">
                                        <div className="interaction-count">
                                            <MessageSquare size={14} />
                                            <span>Discussion</span>
                                        </div>
                                    </div>
                                    <div className="footer-right">
                                        <a
                                            href={`${API_BASE_URL}/phr/records/${record.id}/file?token=${localStorage.getItem('token')}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="action-icon-btn"
                                            title="Download Source"
                                        >
                                            <Download size={18} />
                                        </a>
                                        <button
                                            className="action-icon-btn danger"
                                            onClick={() => handleDelete(record.id)}
                                            title="Purge Record"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Upload Modal */}
            {showUpload && (
                <div className="modal-overlay">
                    <div className="glass-pane auth-card modal-content" style={{ animation: 'none' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <h2 style={{ fontSize: '1.3rem' }}>Deploy New Record</h2>
                            <button className="btn-close" onClick={() => setShowUpload(false)}><X /></button>
                        </div>

                        <form onSubmit={handleUpload}>
                            <div className="form-group">
                                <label className="form-label">Classification</label>
                                <select className="form-select" value={recordType} onChange={e => setRecordType(e.target.value)} required>
                                    <option value="">Select Category</option>
                                    <option value="LAB">Laboratory Report</option>
                                    <option value="XRAY">Radiology (XRAY)</option>
                                    <option value="SCAN">Imaging (MRI/CT)</option>
                                    <option value="PRESCRIPTION">Medical Prescription</option>
                                    <option value="OTHER">Other Documents</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description / Symptoms</label>
                                <textarea
                                    className="form-input"
                                    style={{ height: '100px', resize: 'none' }}
                                    placeholder="Add notes about this record..."
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Upload Data (PDF, Images, etc.)</label>
                                <div className="file-upload-zone">
                                    <input type="file" onChange={e => setFile(e.target.files[0])} required id="file-input" hidden />
                                    <label htmlFor="file-input" style={{ cursor: 'pointer' }}>
                                        <UploadCloud size={32} color="var(--primary)" />
                                        <p>{file ? file.name : "Select or drag file here"}</p>
                                    </label>
                                </div>
                            </div>
                            <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={uploading}>
                                {uploading ? <span className="loader" /> : `Encrypt & Upload`}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Detail & Chat Modal */}
            {selectedRecord && (
                <div className="modal-overlay">
                    <div className="glass-pane modal-content large" style={{ padding: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div className="type-badge"><Shield size={14} /> {selectedRecord.record_type}</div>
                                <h2 style={{ fontSize: '1.4rem' }}>Record Instance #{selectedRecord.id}</h2>
                            </div>
                            <button className="btn-close" onClick={() => setSelectedRecord(null)}><X /></button>
                        </div>

                        <div className="modal-grid-2">
                            <div className="record-details-section">
                                <div className="detail-group">
                                    <div className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Info size={14} /> Description</div>
                                    <div className="glass-pane" style={{ padding: '1rem', marginTop: '0.5rem', background: 'rgba(0,0,0,0.1)' }}>
                                        {selectedRecord.description || "No description provided."}
                                    </div>
                                </div>

                                <div className="detail-group" style={{ marginTop: '1.5rem' }}>
                                    <div className="form-label">Metadata Trace</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-sub)' }}>
                                        <p>Created: {new Date(selectedRecord.created_at).toLocaleString()}</p>
                                        <p>Encryption: AES-256-CBC</p>
                                        <p>Integrity: Verified</p>
                                    </div>
                                </div>

                                <div style={{ marginTop: '2rem' }}>
                                    <a
                                        href={`${API_BASE_URL}/phr/records/${selectedRecord.id}/file?token=${localStorage.getItem('token')}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="btn-primary"
                                        style={{ width: '100%' }}
                                    >
                                        <Download size={18} /> Access Original Source
                                    </a>
                                </div>
                            </div>

                            <div className="chat-section">
                                <RecordChat
                                    recordId={selectedRecord.id}
                                    currentUserId={parseInt(localStorage.getItem("userId"))}
                                    currentUserName={userName}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Records;
