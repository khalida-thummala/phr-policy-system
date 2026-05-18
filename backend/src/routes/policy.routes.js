const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");
const policyController = require("../controllers/policy.controller");

// Patient updates policy
router.post("/update", authMiddleware, policyController.updatePolicy);

// Doctor checks access
router.get("/check", authMiddleware, policyController.checkAccess);

// Patient checks their access logs
router.get("/logs", authMiddleware, policyController.getLogs);

// Patient views their current policy rules
router.get("/my-policies", authMiddleware, policyController.getMyPolicies);
// Dashboard summary stats
router.get("/stats", authMiddleware, policyController.getDashboardStats);

// Delete logs
router.delete("/logs/clear", authMiddleware, policyController.clearLogs);
router.delete("/logs/:id", authMiddleware, policyController.deleteLog);

// Delete policy
router.delete("/:id", authMiddleware, policyController.deletePolicy);

module.exports = router;
