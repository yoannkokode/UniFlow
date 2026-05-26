const express = require("express");
const router = express.Router();
const authRoutes = require("./auth.routes");
const scheduleRoutes = require("./schedule.routes");
const roomRoutes = require("./room.routes");
const notificationRoutes = require("./notification.routes");
const mentorRoutes = require("./mentor.routes");
const mentorApplicationRoutes = require("./mentorApplication.routes");
const chatRoutes = require("./chat.routes");
const paymentRoutes = require("./payment.routes");
const adminRoutes = require("./admin.routes");
const filiereRoutes = require("./filiere.routes");

router.use("/auth", authRoutes);
router.use("/schedules", scheduleRoutes);
router.use("/rooms", roomRoutes);
router.use("/notifications", notificationRoutes);
router.use("/mentors", mentorApplicationRoutes);
router.use("/mentors", mentorRoutes);
router.use("/chat", chatRoutes);
router.use("/payments", paymentRoutes);
router.use("/admin", adminRoutes);
router.use("/filieres", filiereRoutes);

module.exports = router;