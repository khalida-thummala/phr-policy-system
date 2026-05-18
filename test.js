const db = require('./backend/src/config/db');
db.query("SELECT (SELECT COUNT(*) FROM users) as a, (SELECT COUNT(*) FROM health_records) as b", (err, res) => {
console.log(err || res);
process.exit(0);
});
