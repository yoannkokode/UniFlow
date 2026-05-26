const prisma = require("../config/database");
const { ApiError } = require("../utils/ApiError");

const createProfile = async (userId, { bio, competences }) => {
  const existing = await prisma.mentorProfile.findUnique({ where: { userId } });
  if (existing) throw new ApiError(400, "Profil mentor deja existant");

  return await prisma.mentorProfile.create({
    data: {
      userId,
      bio,
      competences: JSON.stringify(competences || []),
    },
    include: { user: { select: { id: true, name: true, filiere: true, niveau: true } } },
  });
};

const search = async (filiere, niveau) => {
  const where = { disponible: true };
  const userWhere = {};
  if (filiere) userWhere.filiere = filiere;
  if (niveau) userWhere.niveau = niveau;

  const mentors = await prisma.mentorProfile.findMany({
    where: {
      ...where,
      user: userWhere,
    },
    include: {
      user: { select: { id: true, name: true, filiere: true, niveau: true, avatar: true } },
      reviews: { select: { note: true } },
    },
  });

  return mentors.map((mentor) => {
    const notes = mentor.reviews.map((r) => r.note);
    const avgRating = notes.length > 0 ? notes.reduce((a, b) => a + b, 0) / notes.length : 0;
    return {
      id: mentor.id,
      bio: mentor.bio,
      competences: JSON.parse(mentor.competences),
      disponible: mentor.disponible,
      user: mentor.user,
      rating: Math.round(avgRating * 10) / 10,
      reviewCount: notes.length,
    };
  });
};

const getById = async (id) => {
  const mentor = await prisma.mentorProfile.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, filiere: true, niveau: true, avatar: true } },
      reviews: {
        include: { student: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!mentor) throw new ApiError(404, "Mentor introuvable");

  const notes = mentor.reviews.map((r) => r.note);
  const avgRating = notes.length > 0 ? notes.reduce((a, b) => a + b, 0) / notes.length : 0;

  return {
    ...mentor,
    competences: JSON.parse(mentor.competences),
    rating: Math.round(avgRating * 10) / 10,
    reviewCount: notes.length,
  };
};

const addReview = async (mentorId, studentId, { note, comment }) => {
  const mentor = await prisma.mentorProfile.findUnique({ where: { id: mentorId } });
  if (!mentor) throw new ApiError(404, "Mentor introuvable");

  if (mentor.userId === studentId) {
    throw new ApiError(400, "Vous ne pouvez pas vous noter vous-meme");
  }

  const existingReview = await prisma.review.findFirst({
    where: { mentorId, studentId },
  });
  if (existingReview) throw new ApiError(400, "Vous avez deja note ce mentor");

  return await prisma.review.create({
    data: { mentorId, studentId, note, comment },
    include: { student: { select: { id: true, name: true } } },
  });
};

const contactMentor = async (mentorProfileId, currentUser) => {
  const mentor = await prisma.mentorProfile.findUnique({
    where: { id: mentorProfileId },
    include: { user: { select: { id: true, name: true } } },
  });

  if (!mentor) throw new ApiError(404, "Mentor introuvable");

  if (mentor.userId === currentUser.id) {
    throw new ApiError(400, "Vous ne pouvez pas vous contacter vous-meme");
  }

  const existingConversation = await prisma.conversation.findFirst({
    where: {
      AND: [
        { participants: { contains: currentUser.id } },
        { participants: { contains: mentor.userId } },
      ],
    },
  });

  if (existingConversation) {
    return {
      conversation: existingConversation,
      isNew: false,
      message: null,
    };
  }

  const participants = JSON.stringify([currentUser.id, mentor.userId]);
  const conversation = await prisma.conversation.create({
    data: { participants },
  });

  const prefilledText = "Bonjour " + mentor.user.name + " ! Je suis " + currentUser.name + " en " + (currentUser.filiere || "") + " " + (currentUser.niveau || "") + ". J'aimerais beneficier de vos conseils et de votre experience. Etes-vous disponible ?";

  const message = await prisma.message.create({
    data: {
      conversationId: conversation.id,
      senderId: currentUser.id,
      contenu: prefilledText,
    },
  });

  return {
    conversation,
    isNew: true,
    message,
  };
};

// Admin : creer un profil mentor pour un utilisateur
const adminCreateProfile = async (userEmail, { bio, competences }) => {
  const user = await prisma.user.findUnique({ where: { email: userEmail } });
  if (!user) throw new ApiError(404, "Utilisateur introuvable");

  const existing = await prisma.mentorProfile.findUnique({ where: { userId: user.id } });
  if (existing) throw new ApiError(400, "Cet utilisateur est deja mentor");

  return await prisma.mentorProfile.create({
    data: {
      userId: user.id,
      bio,
      competences: JSON.stringify(competences || []),
    },
    include: { user: { select: { id: true, name: true, email: true, filiere: true, niveau: true } } },
  });
};

// Admin : retirer un mentor
const adminRemoveProfile = async (mentorId) => {
  const mentor = await prisma.mentorProfile.findUnique({ where: { id: mentorId } });
  if (!mentor) throw new ApiError(404, "Mentor introuvable");

  await prisma.review.deleteMany({ where: { mentorId } });
  return await prisma.mentorProfile.delete({ where: { id: mentorId } });
};

module.exports = { createProfile, search, getById, addReview, contactMentor, adminCreateProfile, adminRemoveProfile };