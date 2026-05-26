const express = require("express");
const router = express.Router();
const chatController = require("../controllers/chat.controller");
const { protect } = require("../middlewares/auth.middleware");

// Accessible a tous les participants des conversations
router.get("/", protect, chatController.getConversations);
router.get("/:id", protect, chatController.getConversationById);
router.get("/:id/messages", protect, chatController.getMessages);
router.post("/:id/messages", protect, chatController.sendMessage);

module.exports = router;
