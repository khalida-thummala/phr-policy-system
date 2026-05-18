const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");
const statsController = require("../controllers/stats.controller");

router.get("/", authMiddleware, statsController.getStats);

module.exports = router;
