const express = require("express");
const router = express.Router();
const scheduleController = require("../controllers/schedule.controller");
const { protect, adminOnly } = require("../middlewares/auth.middleware");

// Routes etudiants (connectes)
router.get("/", protect, scheduleController.getAll);
router.get("/:id", protect, scheduleController.getById);

// Routes admin
router.post("/", protect, adminOnly, scheduleController.create);
router.put("/:id", protect, adminOnly, scheduleController.update);
router.delete("/:id", protect, adminOnly, scheduleController.remove);

module.exports = router;