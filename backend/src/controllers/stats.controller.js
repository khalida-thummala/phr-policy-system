const db = require("../config/db");

exports.getStats = (req, res) => {
    const userId = req.user.id;
    const userRole = req.user.role;

    if (userRole === "PATIENT") {
        // Stats for Patient
        const queries = {
            totalRecords: "SELECT COUNT(*) as count FROM health_records WHERE patient_id = ?",
            totalPolicies: "SELECT COUNT(*) as count FROM access_policies WHERE patient_id = ?",
            recentAccesses: `
                SELECT al.*, u.name as doctor_name 
                FROM access_logs al
                JOIN users u ON al.doctor_id = u.id
                WHERE al.patient_id = ?
                ORDER BY al.accessed_at DESC
                LIMIT 5
            `
        };

        db.query(queries.totalRecords, [userId], (err, recordResults) => {
            if (err) return res.status(500).json({ error: err.message });
            db.query(queries.totalPolicies, [userId], (err, policyResults) => {
                if (err) return res.status(500).json({ error: err.message });
                db.query(queries.recentAccesses, [userId], (err, accessResults) => {
                    if (err) return res.status(500).json({ error: err.message });

                    res.json({
                        totalRecords: recordResults[0].count,
                        totalPolicies: policyResults[0].count,
                        recentAccesses: accessResults
                    });
                });
            });
        });
    } else if (userRole === "DOCTOR") {
        // Stats for Doctor
        const queries = {
            recordsViewed: "SELECT COUNT(*) as count FROM access_logs WHERE doctor_id = ? AND status = 'GRANTED'",
            activePolicies: "SELECT COUNT(*) as count FROM access_policies WHERE doctor_id = ? AND permission = 'READ' AND (expiry_date IS NULL OR expiry_date > NOW())",
            recentActions: `
                SELECT al.*, u.name as patient_name 
                FROM access_logs al
                JOIN users u ON al.patient_id = u.id
                WHERE al.doctor_id = ?
                ORDER BY al.accessed_at DESC
                LIMIT 5
            `
        };

        db.query(queries.recordsViewed, [userId], (err, viewedResults) => {
            if (err) return res.status(500).json({ error: err.message });
            db.query(queries.activePolicies, [userId], (err, policyResults) => {
                if (err) return res.status(500).json({ error: err.message });
                db.query(queries.recentActions, [userId], (err, actionResults) => {
                    if (err) return res.status(500).json({ error: err.message });

                    res.json({
                        totalViews: viewedResults[0].count,
                        activePolicies: policyResults[0].count,
                        recentActions: actionResults
                    });
                });
            });
        });
    }
};
