const notificationService = require("../services/notification.service");
const { catchAsync } = require("../utils/catchAsync");
const { ApiResponse } = require("../utils/ApiResponse");

// Premium + delegue + admin
const getAll = catchAsync(async (req, res) => {
  const notifications = await notificationService.getAll(req.user.id);
  res.json(ApiResponse.success("Mes notifications", notifications));
});

// Accessible a TOUS les etudiants
const getPublicInfos = catchAsync(async (req, res) => {
  const infos = await notificationService.getPublicInfos();
  res.json(ApiResponse.success("Informations", infos));
});

// Admin seulement - voir TOUTES les notifications envoyees
const getAllForAdmin = catchAsync(async (req, res) => {
  const notifications = await notificationService.getAllForAdmin();
  res.json(ApiResponse.success("Toutes les notifications", notifications));
});

// Admin seulement
const send = catchAsync(async (req, res) => {
  const { titre, contenu, type, cible, filiere, niveau } = req.body;
  const result = await notificationService.send({ titre, contenu, type, cible, filiere, niveau });
  res.status(201).json(
    ApiResponse.success(
      "Notification envoyee a " + result.recipientCount + " utilisateur(s) (" + result.targetedTo.filiere + " " + result.targetedTo.niveau + ")",
      result
    )
  );
});

// Premium + delegue
const markAsRead = catchAsync(async (req, res) => {
  await notificationService.markAsRead(req.params.id, req.user.id);
  res.json(ApiResponse.success("Notification marquee comme lue"));
});

// Premium + delegue
const getUnreadCount = catchAsync(async (req, res) => {
  const count = await notificationService.getUnreadCount(req.user.id);
  res.json(ApiResponse.success("Notifications non lues", { count }));
});

// Delegue : generer lien WhatsApp
const getWhatsAppLink = catchAsync(async (req, res) => {
  const result = await notificationService.generateWhatsAppLink(req.params.id);
  res.json(ApiResponse.success("Lien WhatsApp genere", result));
});

module.exports = { getAll, getPublicInfos, getAllForAdmin, send, markAsRead, getUnreadCount, getWhatsAppLink };