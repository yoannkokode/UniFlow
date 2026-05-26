const express = require("express");
const router = express.Router();
const roomController = require("../controllers/room.controller");
const { protect, adminOnly } = require("../middlewares/auth.middleware");

// Routes publiques (etudiants connectes)
router.get("/", protect, roomController.getAll);
router.get("/available", protect, roomController.getAvailable);
router.get("/:id", protect, roomController.getById);

// Routes admin
router.post("/", protect, adminOnly, roomController.create);
router.put("/:id", protect, adminOnly, roomController.update);

module.exports = router;