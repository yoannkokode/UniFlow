const prisma = require("../config/database");
const { ApiError } = require("../utils/ApiError");

const getDashboardStats = async () => {
  const totalUsers = await prisma.user.count();
  const totalPremium = await prisma.user.count({ where: { isPremium: true } });
  const totalStudents = await prisma.user.count({ where: { role: "STUDENT" } });
  const totalAdmins = await prisma.user.count({ where: { role: "ADMIN" } });

  const totalSchedules = await prisma.schedule.count();
  const totalRooms = await prisma.room.count();
  const totalMentors = await prisma.mentorProfile.count();
  const totalConversations = await prisma.conversation.count();
  const totalMessages = await prisma.message.count();
  const totalNotifications = await prisma.notification.count();

  const successfulPayments = await prisma.payment.count({ where: { status: "SUCCESS" } });
  const pendingPayments = await prisma.payment.count({ where: { status: "PENDING" } });
  const failedPayments = await prisma.payment.count({ where: { status: "FAILED" } });

  const revenueResult = await prisma.payment.aggregate({
    where: { status: "SUCCESS" },
    _sum: { montant: true },
  });
  const totalRevenue = revenueResult._sum.montant || 0;

  const premiumRate = totalUsers > 0 ? ((totalPremium / totalUsers) * 100).toFixed(1) : 0;

  return {
    users: {
      total: totalUsers,
      premium: totalPremium,
      students: totalStudents,
      admins: totalAdmins,
      premiumRate: premiumRate + "%",
    },
    content: {
      schedules: totalSchedules,
      rooms: totalRooms,
      mentors: totalMentors,
      notifications: totalNotifications,
    },
    engagement: {
      conversations: totalConversations,
      messages: totalMessages,
    },
    revenue: {
      total: totalRevenue,
      currency: "FCFA",
      successfulPayments,
      pendingPayments,
      failedPayments,
    },
  };
};

const getAllUsers = async () => {
  return await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      filiere: true,
      niveau: true,
      isPremium: true,
      isBlocked: true,
      createdAt: true,
      mentorProfile: { select: { id: true } },
    },
    orderBy: { createdAt: "desc" },
  });
};

const updateUserRole = async (userId, { role, isPremium }) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, "Utilisateur introuvable");

  const updateData = {};
  if (role !== undefined) updateData.role = role;
  if (isPremium !== undefined) updateData.isPremium = isPremium;

  return await prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: { id: true, name: true, email: true, role: true, isPremium: true },
  });
};

const toggleBlockUser = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, "Utilisateur introuvable");

  if (user.role === "ADMIN") {
    throw new ApiError(400, "Impossible de bloquer un administrateur");
  }

  return await prisma.user.update({
    where: { id: userId },
    data: { isBlocked: !user.isBlocked },
    select: { id: true, name: true, email: true, isBlocked: true },
  });
};

const deleteUser = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, "Utilisateur introuvable");

  // Supprimer toutes les donnees liees
  await prisma.userNotification.deleteMany({ where: { userId } });
  await prisma.review.deleteMany({ where: { studentId: userId } });
  await prisma.message.deleteMany({ where: { senderId: userId } });
  await prisma.payment.deleteMany({ where: { userId } });
  await prisma.mentorProfile.deleteMany({ where: { userId } });

  return await prisma.user.delete({ where: { id: userId } });
};

const getRecentActivity = async () => {
  const recentUsers = await prisma.user.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, filiere: true, createdAt: true },
  });

  const recentPayments = await prisma.payment.findMany({
    take: 5,
    where: { status: "SUCCESS" },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true, email: true } } },
  });

  const recentNotifications = await prisma.notification.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
  });

  return { recentUsers, recentPayments, recentNotifications };
};

module.exports = { getDashboardStats, getAllUsers, updateUserRole, deleteUser, toggleBlockUser, getRecentActivity };