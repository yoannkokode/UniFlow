const prisma = require("../config/database");
const { ApiError } = require("../utils/ApiError");

const PREMIUM_PRICE = 5000;

const initiate = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, "Utilisateur introuvable");

  if (user.isPremium) {
    throw new ApiError(400, "Vous etes deja premium");
  }

  const reference = "UNIFLOW-" + Date.now() + "-" + Math.random().toString(36).substring(2, 8).toUpperCase();

  const payment = await prisma.payment.create({
    data: {
      userId,
      montant: PREMIUM_PRICE,
      provider: "FEDAPAY",
      status: "PENDING",
      reference,
    },
  });

  const paymentUrl = "http://localhost:5000/api/payments/simulate/" + reference;

  return {
    payment,
    paymentUrl,
    montant: PREMIUM_PRICE,
    message: "Redirigez l'utilisateur vers paymentUrl pour finaliser",
  };
};

const simulateSuccess = async (reference, { requesterId = null } = {}) => {
  if (process.env.NODE_ENV === "production") {
    throw new ApiError(404, "Route indisponible");
  }

  const payment = await prisma.payment.findUnique({ where: { reference } });
  if (!payment) throw new ApiError(404, "Paiement introuvable");

  if (requesterId && payment.userId !== requesterId) {
    throw new ApiError(403, "Vous n etes pas le proprietaire de ce paiement");
  }

  if (payment.status === "SUCCESS") {
    throw new ApiError(400, "Paiement deja valide");
  }

  await prisma.payment.update({
    where: { reference },
    data: { status: "SUCCESS" },
  });

  const user = await prisma.user.update({
    where: { id: payment.userId },
    data: { isPremium: true },
    select: { id: true, name: true, email: true, isPremium: true },
  });

  return { payment, user };
};

const markPaymentSuccess = async (reference) => {
  const payment = await prisma.payment.findUnique({ where: { reference } });
  if (!payment) throw new ApiError(404, "Paiement introuvable");

  if (payment.status === "SUCCESS") {
    return { payment, alreadyProcessed: true };
  }

  await prisma.payment.update({
    where: { reference },
    data: { status: "SUCCESS" },
  });

  const user = await prisma.user.update({
    where: { id: payment.userId },
    data: { isPremium: true },
    select: { id: true, name: true, email: true, isPremium: true },
  });

  return { payment, user };
};

const handleWebhook = async (data) => {
  const { reference, status } = data || {};
  if (!reference) throw new ApiError(400, "Reference manquante");

  if (status === "approved" || status === "success") {
    return await markPaymentSuccess(reference);
  }

  const payment = await prisma.payment.findUnique({ where: { reference } });
  if (!payment) throw new ApiError(404, "Paiement introuvable");

  await prisma.payment.update({
    where: { reference },
    data: { status: "FAILED" },
  });

  return { message: "Paiement echoue" };
};

const getStatus = async (reference) => {
  const payment = await prisma.payment.findUnique({ where: { reference } });
  if (!payment) throw new ApiError(404, "Paiement introuvable");
  return payment;
};

const getUserPayments = async (userId) => {
  return await prisma.payment.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
};

module.exports = { initiate, simulateSuccess, markPaymentSuccess, handleWebhook, getStatus, getUserPayments };