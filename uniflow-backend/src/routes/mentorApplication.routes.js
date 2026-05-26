const express = require("express");
const router = express.Router();
const controller = require("../controllers/mentorApplication.controller");
const { protect, adminOnly } = require("../middlewares/auth.middleware");

// Etudiant : postuler + voir sa candidature
router.post("/apply", protect, controller.apply);
router.get("/my-application", protect, controller.getMyApplication);

// Admin : gerer les candidatures
router.get("/applications", protect, adminOnly, controller.getAllApplications);
router.put("/applications/:id/accept", protect, adminOnly, controller.acceptApplication);
router.put("/applications/:id/reject", protect, adminOnly, controller.rejectApplication);

module.exports = router;