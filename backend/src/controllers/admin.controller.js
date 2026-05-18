const db = require("../config/db");

// Get all users (Patients and Doctors) - Real time data
exports.getAllUsers = (req, res) => {
    if (req.user.role !== 'ADMIN') {
        return res.status(403).json({ message: "Access Denied: Admin level privilege required." });
    }

    const sql = `
        SELECT id, name, email, role, specialization, created_at 
        FROM users 
        WHERE role IN ('PATIENT', 'DOCTOR')
        ORDER BY created_at DESC
    `;
    
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        // Split for convenience
        const patients = results.filter(u => u.role === 'PATIENT');
        const doctors = results.filter(u => u.role === 'DOCTOR');
        
        res.json({ patients, doctors, total: results.length });
    });
};

exports.getSystemStats = (req, res) => {
    if (req.user.role !== 'ADMIN') {
        return res.status(403).json({ message: "Access Denied." });
    }

    const sql = `
        SELECT 
            (SELECT COUNT(*) FROM users WHERE role = 'PATIENT') as total_patients,
            (SELECT COUNT(*) FROM users WHERE role = 'DOCTOR') as total_doctors,
            (SELECT COUNT(*) FROM health_records) as total_records,
            (SELECT COUNT(*) FROM access_policies) as total_policies,
            (SELECT COUNT(*) FROM access_logs) as total_logs
    `;

    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results[0]);
    });
};
