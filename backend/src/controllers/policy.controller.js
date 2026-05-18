const db = require("../config/db");

// Patient grants or updates access
exports.updatePolicy = (req, res) => {
  const patientId = req.user.id;
  const { doctor_id, record_type, permission, expires_at } = req.body;

  const sql = `
    INSERT INTO access_policies (patient_id, doctor_id, record_type, permission, expires_at)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
    permission = VALUES(permission), expires_at = VALUES(expires_at)
  `;

  db.query(
    sql,
    [patientId, doctor_id, record_type, permission, expires_at || null],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Policy updated successfully" });
    }
  );
};

// Doctor checks if access is allowed
exports.checkAccess = (req, res) => {
  const doctorId = req.user.id;
  const { patient_id, record_type } = req.query;

  const sql = `
    SELECT * FROM access_policies
    WHERE patient_id = ? AND doctor_id = ? AND record_type = ? AND permission = 'READ'
  `;

  db.query(sql, [patient_id, doctorId, record_type], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    if (results.length === 0) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json({ message: "Access granted" });
  });
};

// Patient views their own access logs (or Doctor views their own history)
exports.getLogs = (req, res) => {
  const userId = req.user.id;
  const role = req.user.role;

  let sql = "";
  let params = [];

  if (role === "PATIENT") {
    sql = `
      (SELECT al.id, al.doctor_id, al.patient_id, al.record_type, al.status, al.accessed_at, u.name as entity_name, 'REGULAR' as access_type, NULL as justification
      FROM access_logs al
      LEFT JOIN users u ON al.doctor_id = u.id
      WHERE al.patient_id = ?)
      UNION
      (SELECT el.id, el.doctor_id, el.patient_id, 'ALL' as record_type, 'GRANTED' as status, el.accessed_at, u.name as entity_name, 'EMERGENCY' as access_type, el.justification
      FROM emergency_access_logs el
      LEFT JOIN users u ON el.doctor_id = u.id
      WHERE el.patient_id = ?)
      ORDER BY accessed_at DESC
    `;
    params = [userId, userId];
  } else {
    sql = `
      (SELECT al.id, al.doctor_id, al.patient_id, al.record_type, al.status, al.accessed_at, u.name as entity_name, 'REGULAR' as access_type, NULL as justification
      FROM access_logs al
      LEFT JOIN users u ON al.patient_id = u.id
      WHERE al.doctor_id = ?)
      UNION
      (SELECT el.id, el.doctor_id, el.patient_id, 'ALL' as record_type, 'GRANTED' as status, el.accessed_at, u.name as entity_name, 'EMERGENCY' as access_type, el.justification
      FROM emergency_access_logs el
      LEFT JOIN users u ON el.patient_id = u.id
      WHERE el.doctor_id = ?)
      ORDER BY accessed_at DESC
    `;
    params = [userId, userId];
  }

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    
    // Filter out duplicate identical rapid requests (within the same minute)
    const filteredLogs = [];
    const seen = new Set();
    
    for (const log of results) {
        const dateStr = new Date(log.accessed_at).toISOString().substring(0, 16); // Up to minute precision
        const key = `${log.doctor_id}-${log.patient_id}-${log.record_type}-${log.status}-${dateStr}`;
        if (!seen.has(key)) {
            seen.add(key);
            filteredLogs.push(log);
        }
    }
    
    res.json({ logs: filteredLogs });
  });
};

// Patient lists their current policies (or Doctor lists policies granted to them)
exports.getMyPolicies = (req, res) => {
  const userId = req.user.id;
  const role = req.user.role;

  let sql = "";
  let params = [];

  if (role === "PATIENT") {
    sql = `
      SELECT ap.*, u.name as doctor_name 
      FROM access_policies ap
      LEFT JOIN users u ON ap.doctor_id = u.id
      WHERE ap.patient_id = ?
    `;
    params = [userId];
  } else {
    sql = `
      SELECT ap.*, u.name as patient_name 
      FROM access_policies ap
      LEFT JOIN users u ON ap.patient_id = u.id
      WHERE ap.doctor_id = ? AND ap.permission = 'READ'
    `;
    params = [userId];
  }

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ policies: results });
  });
};

exports.getDashboardStats = (req, res) => {
  const userId = req.user.id;
  const role = req.user.role;

  if (role === 'PATIENT') {
    const sql = `
            SELECT 
                (SELECT COUNT(*) FROM health_records WHERE patient_id = ?) as total_records,
                (SELECT COUNT(*) FROM access_policies WHERE patient_id = ? AND permission = 'READ') as active_policies,
                (SELECT COUNT(DISTINCT doctor_id) FROM access_policies WHERE patient_id = ? AND permission = 'READ') as unique_doctors,
                (SELECT COUNT(*) FROM access_logs WHERE patient_id = ? AND accessed_at > DATE_SUB(NOW(), INTERVAL 7 DAY)) as recent_logs
        `;
    db.query(sql, [userId, userId, userId, userId], (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results[0]);
    });
  } else {
    const sql = `
            SELECT 
                (SELECT COUNT(*) FROM access_policies WHERE doctor_id = ? AND permission = 'READ') as accessible_records,
                (SELECT COUNT(DISTINCT patient_id) FROM access_policies WHERE doctor_id = ? AND permission = 'READ') as granting_patients,
                (SELECT COUNT(*) FROM access_logs WHERE doctor_id = ? AND accessed_at > DATE_SUB(NOW(), INTERVAL 7 DAY)) as recent_views
        `;
    db.query(sql, [userId, userId, userId], (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results[0]);
    });
  }
};

// Patient or Doctor clears their audit trail
exports.clearLogs = (req, res) => {
  const userId = req.user.id;
  const role = req.user.role;

  let sql = "";
  if (role === "PATIENT") {
    sql = `DELETE FROM access_logs WHERE patient_id = ?`;
  } else {
    sql = `DELETE FROM access_logs WHERE doctor_id = ?`;
  }

  db.query(sql, [userId], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Audit logs purged successfully" });
  });
};

// Delete a specific log entry
exports.deleteLog = (req, res) => {
  const userId = req.user.id;
  const logId = req.params.id;
  const role = req.user.role;

  let sql = "";
  let params = [logId, userId];

  if (role === "PATIENT") {
    sql = `DELETE FROM access_logs WHERE id = ? AND patient_id = ?`;
  } else {
    sql = `DELETE FROM access_logs WHERE id = ? AND doctor_id = ?`;
  }

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Log entry not found" });
    res.json({ message: "Log entry removed" });
  });
};

// Revoke / Delete a policy explicitly 
exports.deletePolicy = (req, res) => {
  const patientId = req.user.id;
  const policyId = req.params.id;

  if (req.user.role !== "PATIENT") {
    return res.status(403).json({ message: "Only patients can revoke policies" });
  }

  const sql = `DELETE FROM access_policies WHERE id = ? AND patient_id = ?`;

  db.query(sql, [policyId, patientId], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Policy not found" });
    res.json({ message: "Policy revoked successfully" });
  });
};
