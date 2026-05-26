const express = require("express");
const router = express.Router();
const mentorController = require("../controllers/mentor.controller");
const { protect, premiumOnly, adminOnly } = require("../middlewares/auth.middleware");

// Routes ADMIN
router.post("/admin/create", protect, adminOnly, mentorController.adminCreateProfile);
router.delete("/admin/:id", protect, adminOnly, mentorController.adminRemoveProfile);

// Devenir mentor soi-meme - tous les etudiants connectes
router.post("/profile", protect, mentorController.createProfile);

// PREMIUM seulement
router.get("/", protect, premiumOnly, mentorController.search);
router.get("/:id", protect, premiumOnly, mentorController.getById);
router.post("/:id/review", protect, premiumOnly, mentorController.addReview);
router.post("/:id/contact", protect, premiumOnly, mentorController.contact);

module.exports = router;