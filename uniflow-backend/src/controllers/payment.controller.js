const paymentService = require("../services/payment.service");
const { catchAsync } = require("../utils/catchAsync");
const { ApiResponse } = require("../utils/ApiResponse");

const initiate = catchAsync(async (req, res) => {
  const result = await paymentService.initiate(req.user.id);
  res.status(201).json(ApiResponse.success("Paiement initie", result));
});

const simulate = catchAsync(async (req, res) => {
  const result = await paymentService.simulateSuccess(req.params.reference, {
    requesterId: req.user.id,
  });
  res.json(ApiResponse.success("Paiement valide ! Vous etes maintenant premium", result));
});

const webhook = catchAsync(async (req, res) => {
  const result = await paymentService.handleWebhook(req.body);
  res.json({ received: true, result });
});

const getStatus = catchAsync(async (req, res) => {
  const payment = await paymentService.getStatus(req.params.reference);
  res.json(ApiResponse.success("Statut paiement", payment));
});

const getMyPayments = catchAsync(async (req, res) => {
  const payments = await paymentService.getUserPayments(req.user.id);
  res.json(ApiResponse.success("Mes paiements", payments));
});

module.exports = { initiate, simulate, webhook, getStatus, getMyPayments };