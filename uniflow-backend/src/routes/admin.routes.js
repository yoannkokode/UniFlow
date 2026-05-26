const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller");
const { protect, adminOnly } = require("../middlewares/auth.middleware");

// Toutes les routes admin sont protegees
router.use(protect, adminOnly);

router.get("/stats", adminController.getDashboardStats);
router.get("/activity", adminController.getRecentActivity);
router.get("/users", adminController.getAllUsers);
router.put("/users/:id", adminController.updateUserRole);
router.put("/users/:id/block", adminController.toggleBlockUser);
router.delete("/users/:id", adminController.deleteUser);

module.exports = router;