const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");
const adminController = require("../controllers/admin.controller");

// Admin fetches real-time users config
router.get("/users", authMiddleware, adminController.getAllUsers);

// Admin fetches platform-wide stats
router.get("/stats", authMiddleware, adminController.getSystemStats);

module.exports = router;
