require('dotenv-safe').config({ allowEmptyValues: true });
const db = require('./config/db');

const sql = `ALTER TABLE users MODIFY COLUMN role ENUM('PATIENT', 'DOCTOR', 'ADMIN') NOT NULL`;

db.query(sql, (err, results) => {
    if (err) {
        console.error("Migration failed:", err.message);
    } else {
        console.log("Migration successful: Added ADMIN to role column.");
    }
    process.exit(0);
});
