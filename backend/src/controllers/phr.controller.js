const db = require("../config/db");
const { encrypt, decrypt } = require("../config/encryption");
const path = require("path");
const fs = require("fs");

// Patient adds a new health record
exports.addRecord = (req, res) => {
    const patientId = req.user.id;
    const { record_type, description } = req.body;

    if (req.user.role !== "PATIENT") {
        return res.status(403).json({ message: "Only patients can add records" });
    }

    if (!req.file) {
        return res.status(400).json({ message: "No report file provided" });
    }

    // Wrap the file path in JSON so we don't break existing GET response logic
    const data = JSON.stringify({ fileUrl: req.file.filename });

    // Encrypt the JSON data before storing
    const encryptedData = encrypt(data);

    const sql = `INSERT INTO health_records (patient_id, record_type, description, data) VALUES (?, ?, ?, ?)`;

    db.query(sql, [patientId, record_type, description || null, encryptedData], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Health record added successfully", record_type, fileUrl: req.file.filename });
    });
};

// Doctor or Patient views a record
exports.viewRecord = (req, res) => {
    const userId = req.user.id;
    const role = req.user.role;
    const { patient_id, record_type } = req.query;

    if (!patient_id) {
        return res.status(400).json({ message: "Patient ID node is required" });
    }

    // If PATIENT is requesting their own record
    if (role === "PATIENT" && userId == patient_id) {
        return fetchRecord(patient_id, record_type || 'ALL', res);
    }

    // If DOCTOR is requesting, check policies or emergency
    if (role === "DOCTOR") {
        if (record_type && record_type !== 'ALL') {
            const policySql = `
                SELECT permission, expires_at FROM access_policies 
                WHERE patient_id = ? AND doctor_id = ? AND record_type = ?
            `;
            db.query(policySql, [patient_id, userId, record_type], (err, results) => {
                if (err) return res.status(500).json({ error: err.message });

                const policy = results[0];
                if (policy && policy.permission === 'READ' && (!policy.expires_at || new Date(policy.expires_at) > new Date())) {
                    // Log successful REGULAR access
                    const logSql = `INSERT INTO access_logs (doctor_id, patient_id, record_type, status) VALUES (?, ?, ?, 'GRANTED')`;
                    db.query(logSql, [userId, patient_id, record_type], (logErr) => {
                        if (logErr) console.error("Audit Logging Failed:", logErr.message);
                    });
                    
                    return fetchRecord(patient_id, record_type, res);
                }

                // Fallback to emergency check
                checkEmergencyAccess(userId, patient_id, record_type, res);
            });
        } else {
            // No specific record type, must check emergency override
            checkEmergencyAccess(userId, patient_id, 'ALL', res);
        }
    } else {
        res.status(403).json({ message: "Access Denied. Role mismatch." });
    }
};

function checkEmergencyAccess(doctorId, patientId, recordType, res) {
    const emergencySql = `SELECT id FROM emergency_access_logs WHERE doctor_id = ? AND patient_id = ? LIMIT 1`;
    db.query(emergencySql, [doctorId, patientId], (err, emergencyResults) => {
        if (err) return res.status(500).json({ error: err.message });

        if (emergencyResults.length > 0) {
            // Log successful EMERGENCY access view
            const logSql = `INSERT INTO access_logs (doctor_id, patient_id, record_type, status) VALUES (?, ?, ?, 'GRANTED')`;
            db.query(logSql, [doctorId, patientId, recordType], (logErr) => {
                if (logErr) console.error("Audit Logging Failed:", logErr.message);
            });
            
            // Emergency access granted
            return fetchRecord(patientId, recordType, res);
        } else {
            // Log final DENIAL after both policy and emergency failed
            const logDenySql = `INSERT INTO access_logs (doctor_id, patient_id, record_type, status) VALUES (?, ?, ?, 'DENIED')`;
            db.query(logDenySql, [doctorId, patientId, recordType], (logErr) => {
                if (logErr) console.error("Audit Logging Failed:", logErr.message);
            });
            return res.status(403).json({ message: "Access Denied. No active policy or emergency clearance found." });
        }
    });
}

// Patient lists all their records
exports.getMyRecords = (req, res) => {
    const patientId = req.user.id;
    const { category } = req.query; // Filter

    let sql = `SELECT * FROM health_records WHERE patient_id = ?`;
    const params = [patientId];

    if (category && category !== 'ALL') {
        sql += ` AND record_type = ?`;
        params.push(category);
    }

    sql += ` ORDER BY created_at DESC`;

    db.query(sql, params, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });

        const decryptedResults = results.map(row => {
            let decryptedData;
            try {
                decryptedData = decrypt(row.data);
                decryptedData = JSON.parse(decryptedData);
            } catch (e) {
                try {
                    decryptedData = typeof row.data === "string" ? JSON.parse(row.data) : row.data;
                } catch (parseErr) {
                    decryptedData = { error: "DATA_UNREADABLE", original: row.data };
                }
            }
            return { ...row, data: decryptedData };
        });

        res.json({ records: decryptedResults });
    });
};

// Doctor lists patients they have access to
exports.getMyPatients = (req, res) => {
    const doctorId = req.user.id;

    if (req.user.role !== "DOCTOR") {
        return res.status(403).json({ message: "Only doctors can view their patients" });
    }

    const sql = `
        SELECT DISTINCT u.id, u.name, u.email 
        FROM users u
        JOIN access_policies ap ON u.id = ap.patient_id
        WHERE ap.doctor_id = ? AND ap.permission = 'READ' AND (ap.expires_at IS NULL OR ap.expires_at > NOW())
    `;

    db.query(sql, [doctorId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ patients: results });
    });
};

// Patient deletes a record
exports.deleteRecord = (req, res) => {
    const patientId = req.user.id;
    const recordId = req.params.id;

    const sql = `DELETE FROM health_records WHERE id = ? AND patient_id = ?`;
    db.query(sql, [recordId, patientId], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: "Record not found" });
        res.json({ message: "Record deleted successfully" });
    });
};

// Add a comment/chat message to a record
exports.addComment = (req, res) => {
    const userId = req.user.id;
    const { recordId } = req.params;
    const { comment } = req.body;

    if (!comment) return res.status(400).json({ message: "Comment cannot be empty" });

    // Verify access before commenting
    const verifySql = `
        SELECT r.patient_id, p.permission, p.expires_at 
        FROM health_records r
        LEFT JOIN access_policies p ON r.patient_id = p.patient_id AND p.record_type = r.record_type AND p.doctor_id = ?
        WHERE r.id = ?
    `;

    db.query(verifySql, [userId, recordId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: "Record not found" });

        const record = results[0];
        const isOwner = record.patient_id === userId;
        const hasPolicy = record.permission === 'READ' && (!record.expires_at || new Date(record.expires_at) > new Date());

        if (isOwner || hasPolicy) {
            return insertComment(recordId, userId, comment, res);
        }

        // Check for emergency access
        const emergencySql = `SELECT id FROM emergency_access_logs WHERE doctor_id = ? AND patient_id = ? LIMIT 1`;
        db.query(emergencySql, [userId, record.patient_id], (eErr, eResults) => {
            if (eErr) return res.status(500).json({ error: eErr.message });
            
            if (eResults.length > 0) {
                return insertComment(recordId, userId, comment, res);
            } else {
                return res.status(403).json({ message: "Access Denied. You cannot comment on this record." });
            }
        });
    });
};

function insertComment(recordId, userId, comment, res) {
    const sql = `INSERT INTO record_comments (record_id, user_id, comment) VALUES (?, ?, ?)`;
    db.query(sql, [recordId, userId, comment], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Comment added successfully" });
    });
}

// Get all comments for a record
exports.getComments = (req, res) => {
    const { recordId } = req.params;
    const userId = req.user.id;

    // Verify access
    const verifySql = `
        SELECT r.patient_id, p.permission, p.expires_at 
        FROM health_records r
        LEFT JOIN access_policies p ON r.patient_id = p.patient_id AND p.record_type = r.record_type AND p.doctor_id = ?
        WHERE r.id = ?
    `;

    db.query(verifySql, [userId, recordId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: "Record not found" });

        const record = results[0];
        const isOwner = record.patient_id === userId;
        const hasPolicy = record.permission === 'READ' && (!record.expires_at || new Date(record.expires_at) > new Date());

        if (isOwner || hasPolicy) {
            return fetchComments(recordId, res);
        }

        // Check for emergency access
        const emergencySql = `SELECT id FROM emergency_access_logs WHERE doctor_id = ? AND patient_id = ? LIMIT 1`;
        db.query(emergencySql, [userId, record.patient_id], (eErr, eResults) => {
            if (eErr) return res.status(500).json({ error: eErr.message });
            
            if (eResults.length > 0) {
                return fetchComments(recordId, res);
            } else {
                return res.status(403).json({ message: "Access Denied." });
            }
        });
    });
};

function fetchComments(recordId, res) {
    const sql = `
        SELECT c.*, u.name as user_name, u.role as user_role 
        FROM record_comments c
        JOIN users u ON c.user_id = u.id
        WHERE c.record_id = ?
        ORDER BY c.created_at ASC
    `;
    db.query(sql, [recordId], (err, comments) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ comments });
    });
}

// Helper function to return FHIR-compatible mock response
function fetchRecord(patientId, recordType, res) {
    let sql = `
        SELECT r.*, 
        (SELECT COUNT(*) FROM record_comments WHERE record_id = r.id) as comment_count 
        FROM health_records r 
        WHERE r.patient_id = ?
    `;
    const params = [patientId];

    if (recordType && recordType !== 'ALL') {
        sql += ` AND r.record_type = ?`;
        params.push(recordType);
    }

    sql += ` ORDER BY r.created_at DESC`;

    db.query(sql, params, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });

        // FHIR-compatible response format
        const fhirResponse = {
            resourceType: "Bundle",
            type: "searchset",
            total: results.length,
            entry: results.map(row => {
                let decryptedData;
                try {
                    decryptedData = decrypt(row.data);
                    decryptedData = JSON.parse(decryptedData);
                } catch (e) {
                    try {
                        decryptedData = typeof row.data === "string" ? JSON.parse(row.data) : row.data;
                    } catch (parseErr) {
                        decryptedData = { error: "DATA_UNREADABLE", original: row.data };
                    }
                }

                return {
                    resource: {
                        resourceType: "Observation",
                        id: row.id,
                        status: "final",
                        code: { text: row.record_type },
                        description: row.description,
                        subject: { reference: `Patient/${row.patient_id}` },
                        valueString: decryptedData,
                        commentCount: row.comment_count,
                        issued: row.created_at
                    }
                };
            })
        };

        res.json(fhirResponse);
    });
}

// Secure file download after policy check
exports.downloadFile = (req, res) => {
    const userId = req.user.id;
    const role = req.user.role;
    const recordId = req.params.id;

    // Verify access
    const verifySql = `
        SELECT r.patient_id, r.record_type, r.data, p.permission, p.expires_at 
        FROM health_records r
        LEFT JOIN access_policies p ON r.patient_id = p.patient_id AND p.record_type = r.record_type AND p.doctor_id = ?
        WHERE r.id = ?
    `;

    db.query(verifySql, [userId, recordId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: "Record not found" });

        const record = results[0];
        const isOwner = record.patient_id === userId && role === 'PATIENT';
        
        // Check regular policy
        let hasAccess = role === 'DOCTOR' && record.permission === 'READ' && (!record.expires_at || new Date(record.expires_at) > new Date());

        // Check if emergency access was granted (look in emergency_access_logs)
        if (!isOwner && !hasAccess && role === 'DOCTOR') {
            const emergencySql = `SELECT id FROM emergency_access_logs WHERE doctor_id = ? AND patient_id = ? LIMIT 1`;
            db.query(emergencySql, [userId, record.patient_id], (err, emergencyResults) => {
                if (err) return res.status(500).json({ error: err.message });
                
                if (emergencyResults.length > 0) {
                    // Emergency access exists
                    return serveFile(record.data, res);
                } else {
                    // Log denial for file download
                    const logDenySql = `INSERT INTO access_logs (doctor_id, patient_id, record_type, status) VALUES (?, ?, ?, 'DENIED')`;
                    db.query(logDenySql, [userId, record.patient_id, record.record_type], (logErr) => {
                        if (logErr) console.error("Audit Logging Failed:", logErr.message);
                    });
                    return res.status(403).json({ message: "Access Denied." });
                }
            });
        } else if (isOwner || hasAccess) {
            if (hasAccess) {
                // Log successful file access by doctor
                const logSql = `INSERT INTO access_logs (doctor_id, patient_id, record_type, status) VALUES (?, ?, ?, 'GRANTED')`;
                db.query(logSql, [userId, record.patient_id, record.record_type], (logErr) => {
                    if (logErr) console.error("Audit Logging Failed:", logErr.message);
                });
            }
            return serveFile(record.data, res);
        } else {
            return res.status(403).json({ message: "Access Denied." });
        }
    });
};

function serveFile(data, res) {
    let decryptedData;
    try {
        decryptedData = decrypt(data);
        decryptedData = JSON.parse(decryptedData);
    } catch (e) {
        decryptedData = typeof data === "string" ? JSON.parse(data) : data;
    }

    const filename = decryptedData.fileUrl;
    if (!filename) return res.status(404).json({ message: "No file associated with this record." });

    const filePath = path.join(__dirname, "../../uploads", filename);
    if (fs.existsSync(filePath)) {
        res.download(filePath);
    } else {
        res.status(404).json({ message: "File not found on server" });
    }
}

// Emergency Access (Break the Glass) - DEACTIVATED BY POLICY
exports.emergencyAccess = (req, res) => {
    return res.status(405).json({ 
        message: "Emergency clinical overrides have been decommissioned. Please request explicit patient authorization via the standing policy framework." 
    });
};

