const db = require("../config/db");

const checkPolicyAccess = (req, res, next) => {
    const requesterId = req.user.id;
    const requesterRole = req.user.role;
    const { patient_id, record_type } = req.query;

    if (!patient_id || !record_type) {
        return res.status(400).json({ message: "Missing patient_id or record_type" });
    }

    // If PATIENT is requesting, they can only view their own records
    if (requesterRole === "PATIENT") {
        if (requesterId != patient_id) {
            return res.status(403).json({ message: "Access Denied: You can only view your own records" });
        }
        return next();
    }

    // If DOCTOR is requesting, check access_policies
    if (requesterRole === "DOCTOR") {
        const policySql = `
            SELECT permission, expiry_date FROM access_policies 
            WHERE patient_id = ? AND doctor_id = ? AND record_type = ?
        `;

        db.query(policySql, [patient_id, requesterId, record_type], (err, results) => {
            if (err) return res.status(500).json({ error: err.message });

            let accessGranted = false;
            let denailReason = "Access Denied by Policy";

            if (results.length > 0) {
                const policy = results[0];
                const now = new Date();
                const isExpired = policy.expiry_date && new Date(policy.expiry_date) < now;

                if (policy.permission === 'READ' && !isExpired) {
                    accessGranted = true;
                } else if (isExpired) {
                    denailReason = "Access Denied: Policy has expired";
                }
            }

            // Log the access attempt
            const logSql = `INSERT INTO access_logs (doctor_id, patient_id, record_type, status) VALUES (?, ?, ?, ?)`;
            db.query(logSql, [requesterId, patient_id, record_type, accessGranted ? 'GRANTED' : 'DENIED']);

            if (accessGranted) {
                return next();
            } else {
                return res.status(403).json({ message: denailReason });
            }
        });
    } else {
        return res.status(403).json({ message: "Access Denied: Unauthorized role" });
    }
};

module.exports = checkPolicyAccess;
