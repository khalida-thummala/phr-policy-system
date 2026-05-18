const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");
const checkPolicyAccess = require("../middleware/checkPolicyAccess");
const phrController = require("../controllers/phr.controller");

const multer = require("multer");
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    },
});
const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        cb(null, true); // Allow all file types
    }
});

// Patient adds new health record
router.post("/add", authMiddleware, upload.single("report"), phrController.addRecord);
// Doctor or Patient views a record 
router.get("/view", authMiddleware, phrController.viewRecord);
// Patient lists their own records
router.get("/my-records", authMiddleware, phrController.getMyRecords);
// Doctor lists patients they have access to
router.get("/my-patients", authMiddleware, phrController.getMyPatients);

// Patient deletes a record
router.delete("/:id", authMiddleware, phrController.deleteRecord);

// Chat / Comments on records
router.post("/records/:recordId/comments", authMiddleware, phrController.addComment);
router.get("/records/:recordId/comments", authMiddleware, phrController.getComments);

// Secure File Download
router.get("/records/:id/file", authMiddleware, phrController.downloadFile);

// Emergency Access (Break the Glass)
router.post("/emergency-access", authMiddleware, phrController.emergencyAccess);

module.exports = router;
