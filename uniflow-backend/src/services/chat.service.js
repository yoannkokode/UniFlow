const prisma = require("../config/database");
const { ApiError } = require("../utils/ApiError");

const getConversations = async (userId) => {
  const conversations = await prisma.conversation.findMany({
    where: {
      participants: { contains: userId },
    },
    include: {
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Ajouter les infos des participants
  const result = [];
  for (const conv of conversations) {
    const participantIds = JSON.parse(conv.participants);
    const otherUserId = participantIds.find((id) => id !== userId);

    const otherUser = await prisma.user.findUnique({
      where: { id: otherUserId },
      select: { id: true, name: true, avatar: true, filiere: true, niveau: true },
    });

    result.push({
      id: conv.id,
      otherUser,
      lastMessage: conv.messages[0] || null,
      createdAt: conv.createdAt,
    });
  }

  return result;
};

const getMessages = async (conversationId, userId) => {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
  });

  if (!conversation) throw new ApiError(404, "Conversation introuvable");

  if (!conversation.participants.includes(userId)) {
    throw new ApiError(403, "Vous ne faites pas partie de cette conversation");
  }

  return await prisma.message.findMany({
    where: { conversationId },
    include: {
      sender: { select: { id: true, name: true, avatar: true } },
    },
    orderBy: { createdAt: "asc" },
  });
};

const getConversationById = async (conversationId, userId) => {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
  });

  if (!conversation) throw new ApiError(404, "Conversation introuvable");

  const participantIds = JSON.parse(conversation.participants);
  if (!participantIds.includes(userId)) {
    throw new ApiError(403, "Vous ne faites pas partie de cette conversation");
  }

  const otherUserId = participantIds.find((id) => id !== userId);
  const otherUser = otherUserId
    ? await prisma.user.findUnique({
        where: { id: otherUserId },
        select: { id: true, name: true, avatar: true, filiere: true, niveau: true },
      })
    : null;

  const messages = await prisma.message.findMany({
    where: { conversationId },
    include: {
      sender: { select: { id: true, name: true, avatar: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return {
    id: conversation.id,
    createdAt: conversation.createdAt,
    otherUser,
    messages,
  };
};

const sendMessage = async (conversationId, senderId, contenu) => {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
  });

  if (!conversation) throw new ApiError(404, "Conversation introuvable");

  if (!conversation.participants.includes(senderId)) {
    throw new ApiError(403, "Vous ne faites pas partie de cette conversation");
  }

  return await prisma.message.create({
    data: {
      conversationId,
      senderId,
      contenu,
    },
    include: {
      sender: { select: { id: true, name: true, avatar: true } },
    },
  });
};

module.exports = { getConversations, getConversationById, getMessages, sendMessage };