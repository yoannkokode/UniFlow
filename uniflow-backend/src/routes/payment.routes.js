const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/payment.controller");
const { protect } = require("../middlewares/auth.middleware");
const { verifyFedapaySignature } = require("../middlewares/webhookSignature.middleware");

router.post("/initiate", protect, paymentController.initiate);
router.get("/status/:reference", protect, paymentController.getStatus);
router.get("/history", protect, paymentController.getMyPayments);

router.get("/simulate/:reference", protect, paymentController.simulate);

router.post("/webhook", verifyFedapaySignature, paymentController.webhook);

module.exports = router;
