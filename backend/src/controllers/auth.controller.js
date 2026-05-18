const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.register = (req, res) => {
  const { name, email, password, role, specialization } = req.body;

  const hashedPassword = bcrypt.hashSync(password, 8);

  const sql = `
    INSERT INTO users (name, email, password, role, specialization)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(sql, [name, email, hashedPassword, role, specialization || null], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "User registered successfully" });
  });
};

exports.login = (req, res) => {
  const { email, password } = req.body;

  const sql = `SELECT * FROM users WHERE email = ?`;

  db.query(sql, [email], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0)
      return res.status(401).json({ message: "User not found" });

    const user = results[0];

    const isValid = bcrypt.compareSync(password, user.password);
    if (!isValid)
      return res.status(401).json({ message: "Invalid password" });

    const token = jwt.sign(
      { id: user.id, role: user.role, name: user.name },
      process.env.JWT_SECRET || "SECRET_KEY",
      { expiresIn: "1h" }
    );

    res.json({ 
      message: "Login successful", 
      token, 
      name: user.name, 
      email: user.email, 
      role: user.role, 
      id: user.id,
      specialization: user.specialization 
    });
  });
};

exports.getProfile = (req, res) => {
  const userId = req.user.id;
  const role = req.user.role;

  const sqlUser = `SELECT id, name, email, role, specialization, created_at FROM users WHERE id = ?`;

  db.query(sqlUser, [userId], (err, userResults) => {
    if (err) {
      console.error("Profile DB Error (User):", err);
      return res.status(500).json({ error: err.message });
    }
    if (userResults.length === 0) return res.status(404).json({ message: "User not found" });

    const user = userResults[0];

    // Fetch history (History = health records uploaded by patient)
    let sqlHistory = "";
    if (role === "PATIENT") {
      sqlHistory = `SELECT id, record_type, created_at FROM health_records WHERE patient_id = ? ORDER BY created_at DESC`;
    } else {
      sqlHistory = `SELECT al.id, al.record_type, al.accessed_at as created_at, u.name as patient_name FROM access_logs al JOIN users u ON al.patient_id = u.id WHERE al.doctor_id = ? ORDER BY al.accessed_at DESC`;
    }

    db.query(sqlHistory, [userId], (err, historyResults) => {
      if (err) {
        console.error("Profile DB Error (History):", err);
        return res.status(500).json({ error: err.message });
      }
      res.json({
        profile: user,
        history: historyResults || []
      });
    });
  });
};

// List all doctors in the framework
exports.getDoctors = (req, res) => {
  const sql = `SELECT id, name, email, specialization FROM users WHERE role = 'DOCTOR'`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ doctors: results });
  });
};

// Terminate User Identity and purge all associated nodes
exports.deleteAccount = (req, res) => {
  const userId = req.user.id;

  // The database schema has CASCADE DELETE on patient_id/doctor_id/user_id 
  // for all child tables (health_records, access_policies, access_logs, record_comments).
  const sql = `DELETE FROM users WHERE id = ?`;

  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Identity node not found" });
    res.json({ message: "Security Identity Terminated Successfully" });
  });
};

exports.updateProfile = (req, res) => {
  const userId = req.user.id;
  const { name, specialization } = req.body;

  const sql = `UPDATE users SET name = ?, specialization = ? WHERE id = ?`;
  db.query(sql, [name, specialization || null, userId], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Profile updated successfully" });
  });
};

