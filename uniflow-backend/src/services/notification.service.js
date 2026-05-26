const prisma = require("../config/database");
const { ApiError } = require("../utils/ApiError");
const emailService = require("./email.service");

const getAll = async (userId) => {
  return await prisma.userNotification.findMany({
    where: { userId },
    include: { notification: true },
    orderBy: { notification: { createdAt: "desc" } },
  });
};

// Informations VRAIMENT publiques (sans cible particuliere)
// Les notifications INFORMATION ciblees arrivent par /api/notifications (UserNotifications)
const getPublicInfos = async () => {
  // Une notif est publique si elle n'a AUCUN UserNotification lie
  // (les notifs sans cible ne creent pas de UserNotification pour chaque user)
  const allInfos = await prisma.notification.findMany({
    where: { type: "INFORMATION" },
    include: { recipients: true },
    orderBy: { createdAt: "desc" },
  });

  // On garde uniquement celles qui n'ont pas de destinataires specifiques
  const publicOnly = allInfos.filter((n) => n.recipients.length === 0);

  // On retire le champ recipients avant de renvoyer
  return publicOnly.map(({ recipients, ...rest }) => rest);
};

// Admin : voir TOUTES les notifications envoyees
const getAllForAdmin = async () => {
  return await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
  });
};

const send = async ({ titre, contenu, type, cible, filiere, niveau }) => {
  const notification = await prisma.notification.create({
    data: { titre, contenu, type, cible: cible || "ALL" },
  });

  // Construire le filtre selon ce qui est precise
  let where = { isBlocked: false };
  if (filiere) where.filiere = filiere;
  if (niveau) where.niveau = niveau;

  // Recuperer les utilisateurs avec leur email pour pouvoir leur envoyer un mail
  const users = await prisma.user.findMany({
    where,
    select: { id: true, email: true, name: true, filiere: true, niveau: true, isPremium: true },
  });

  // Creer UserNotifications UNIQUEMENT si une cible est precisee (filiere ou niveau)
  // Sinon c'est une notification publique visible par tous via getPublicInfos
  const hasTarget = filiere || niveau;
  if (hasTarget) {
    await prisma.userNotification.createMany({
      data: users.map((user) => ({
        userId: user.id,
        notificationId: notification.id,
      })),
    });
  }

  // Envoyer les emails en arriere-plan UNIQUEMENT aux Premium
  (async () => {
    const premiumUsers = users.filter((u) => u.isPremium === true);
    console.log("Envoi de " + premiumUsers.length + " email(s) Premium (sur " + users.length + " etudiants cibles) pour : " + titre);
    for (const user of premiumUsers) {
      try {
        await emailService.sendNotificationEmail(user, notification);
      } catch (err) {
        console.error("Erreur email vers " + user.email + " : " + err.message);
      }
    }
    console.log("Tous les emails Premium envoyes !");
  })();

  return {
    notification,
    recipientCount: users.length,
    targetedTo: {
      filiere: filiere || "toutes",
      niveau: niveau || "tous",
    },
  };
};

const markAsRead = async (id, userId) => {
  const notif = await prisma.userNotification.findFirst({
    where: { id, userId },
  });

  if (!notif) throw new ApiError(404, "Notification introuvable");

  return await prisma.userNotification.update({
    where: { id },
    data: { read: true },
  });
};

const getUnreadCount = async (userId) => {
  const count = await prisma.userNotification.count({
    where: { userId, read: false },
  });
  return count;
};

// Generer un message WhatsApp formate
const generateWhatsAppLink = async (notificationId) => {
  const notif = await prisma.notification.findUnique({
    where: { id: notificationId },
  });

  if (!notif) throw new ApiError(404, "Notification introuvable");

  const message = `*${notif.titre}*\n\n${notif.contenu}\n\n_Via UniFlow_`;
  const encoded = encodeURIComponent(message);

  return {
    link: "https://wa.me/?text=" + encoded,
    message: message,
  };
};

module.exports = { getAll, getPublicInfos, getAllForAdmin, send, markAsRead, getUnreadCount, generateWhatsAppLink };