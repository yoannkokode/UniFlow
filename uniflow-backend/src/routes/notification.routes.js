const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notification.controller");
const { protect, adminOnly, premiumOnly, delegueOnly } = require("../middlewares/auth.middleware");

// Route PUBLIQUE - tous les etudiants connectes
router.get("/infos", protect, notificationController.getPublicInfos);

// Route ADMIN - voir TOUTES les notifications envoyees
router.get("/all", protect, adminOnly, notificationController.getAllForAdmin);

// Routes accessibles a TOUS les etudiants connectes (plateforme)
router.get("/", protect, notificationController.getAll);
router.get("/unread", protect, notificationController.getUnreadCount);
router.put("/:id/read", protect, notificationController.markAsRead);

// Route DELEGUE (+ admin) - generer lien WhatsApp
router.get("/:id/whatsapp", protect, delegueOnly, notificationController.getWhatsAppLink);

// Route ADMIN - envoyer notification
router.post("/", protect, adminOnly, notificationController.send);

module.exports = router;