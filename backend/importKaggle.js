require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('./src/config/db');
const { encrypt } = require('./src/config/encryption');
const bcrypt = require('bcryptjs');

const CSV_PATH = path.join(__dirname, 'dataset', 'extracted', 'sample_labels.csv');
const IMAGES_DIR = path.join(__dirname, 'dataset', 'extracted', 'sample', 'images');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const IMPORT_LIMIT = 50; // We'll import 50 sample X-rays for demonstration

async function importDataset() {
    console.log("Starting Unified Dataset Import...");

    // 1. Ensure a single unified patient exists
    const dummyEmail = 'patient@phr.com';
    let patientId;
    
    // Check if unified user exists
    const [users] = await db.promise().query("SELECT id FROM users WHERE email = ?", [dummyEmail]);
    
    if (users.length > 0) {
        patientId = users[0].id;
        console.log(`Using existing Unified Patient ID: ${patientId}`);
        await db.promise().query("DELETE FROM health_records WHERE patient_id = ?", [patientId]);
        console.log("Cleared old records for a fresh unified import...");
    } else {
        const passwordHash = await bcrypt.hash("password123", 10);
        const [result] = await db.promise().query(
            "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'PATIENT')",
            ['John Doe (Unified Patient)', dummyEmail, passwordHash]
        );
        patientId = result.insertId;
        console.log(`Created new Unified Patient with ID: ${patientId}`);
    }

    // 2. Read CSV file for X-ray data
    if (!fs.existsSync(CSV_PATH)) {
        console.warn("Kaggle CSV not found. Proceeding with template-only import.");
    }

    const rows = fs.existsSync(CSV_PATH) ? fs.readFileSync(CSV_PATH, 'utf-8').split('\n').slice(1) : [];
    
    let count = 0;
    const categories = ['LAB', 'XRAY', 'PRESCRIPTION', 'SCAN', 'OTHER'];

    for (let i = 0; i < IMPORT_LIMIT; i++) {
        const recordType = categories[i % categories.length];
        let filename = "";
        let description = "";
        
        if (recordType === 'XRAY' && rows[count]) {
            const cols = rows[count].split(',');
            filename = cols[0];
            const findings = cols[1];
            description = `Radiology Finding: ${findings}. Standard chest X-ray procedure.`;
            
            const sourcePath = path.join(IMAGES_DIR, filename);
            const destPath = path.join(UPLOADS_DIR, filename);
            
            if (fs.existsSync(sourcePath)) {
                fs.copyFileSync(sourcePath, destPath);
                count++;
            } else {
                // Fallback if image missing
                filename = "medical_scan_template.png";
                description = "Chest Radiology Scan (Template)";
            }
        } else if (recordType === 'LAB') {
            filename = "lab_report_template.png";
            description = "Comprehensive Metabolic Panel - Blood Chemistry Analysis.";
        } else if (recordType === 'PRESCRIPTION') {
            filename = "prescription_template.png";
            description = "Maintenance Medication Prescription - Refill authorized.";
        } else if (recordType === 'SCAN') {
            filename = "medical_scan_template.png";
            description = "Diagnostic MRI Scan - Neurological assessment.";
        } else {
            filename = "medical_scan_template.png";
            description = "General Health Document and Clinical Notes.";
        }

        const fileData = JSON.stringify({ fileUrl: filename });
        const encryptedData = encrypt(fileData);

        await db.promise().query(
            "INSERT INTO health_records (patient_id, record_type, description, data) VALUES (?, ?, ?, ?)",
            [patientId, recordType, description, encryptedData]
        );

        console.log(`Added [${recordType}]: ${description.substring(0, 40)}...`);
    }

    console.log(`\n✅ Successfully created ${IMPORT_LIMIT} diverse reports under one patient!`);
    console.log(`Login Email: patient@phr.com | Password: password123`);
    process.exit(0);
}

importDataset().catch(console.error);
