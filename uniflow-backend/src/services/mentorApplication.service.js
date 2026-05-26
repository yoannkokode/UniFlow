const prisma = require("../config/database");
const { ApiError } = require("../utils/ApiError");

// Etudiant L3 postule pour devenir mentor
const apply = async (userId, { bio, competences, disponibilite, experience, message }) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, "Utilisateur introuvable");

  if (user.niveau !== "L3") {
    throw new ApiError(403, "Seuls les etudiants de Licence 3 peuvent devenir mentors");
  }

  // Verifier s'il est deja mentor
  const existingProfile = await prisma.mentorProfile.findUnique({ where: { userId } });
  if (existingProfile) {
    throw new ApiError(400, "Tu es deja mentor !");
  }

  // Verifier s'il a une candidature PENDING
  const pending = await prisma.mentorApplication.findFirst({
    where: { userId, status: "PENDING" },
  });
  if (pending) {
    throw new ApiError(400, "Tu as deja une candidature en attente");
  }

  const application = await prisma.mentorApplication.create({
    data: {
      userId,
      bio: bio || "",
      competences: competences || "",
      disponibilite: disponibilite || "",
      experience: experience || "",
      message: message || "",
      status: "PENDING",
    },
  });

  return application;
};

// Etudiant voit sa derniere candidature
const getMyApplication = async (userId) => {
  return await prisma.mentorApplication.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
};

// Admin voit toutes les candidatures
const getAllApplications = async () => {
  return await prisma.mentorApplication.findMany({
    include: {
      user: {
        select: { id: true, name: true, email: true, filiere: true, niveau: true, avatar: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};

// Admin accepte une candidature : cree le MentorProfile + Premium
const acceptApplication = async (applicationId, adminComment) => {
  const application = await prisma.mentorApplication.findUnique({
    where: { id: applicationId },
  });
  if (!application) throw new ApiError(404, "Candidature introuvable");
  if (application.status !== "PENDING") {
    throw new ApiError(400, "Cette candidature a deja ete traitee");
  }

  // Creer le MentorProfile
  await prisma.mentorProfile.create({
    data: {
      userId: application.userId,
      bio: application.bio,
      competences: application.competences,
      disponible: true,
    },
  });

  // Passer l'utilisateur en Premium
  await prisma.user.update({
    where: { id: application.userId },
    data: { isPremium: true },
  });

  // Marquer candidature comme acceptee
  const updated = await prisma.mentorApplication.update({
    where: { id: applicationId },
    data: {
      status: "ACCEPTED",
      adminComment: adminComment || null,
    },
  });

  return updated;
};

// Admin refuse une candidature (l'etudiant peut repostuler)
const rejectApplication = async (applicationId, adminComment) => {
  const application = await prisma.mentorApplication.findUnique({
    where: { id: applicationId },
  });
  if (!application) throw new ApiError(404, "Candidature introuvable");
  if (application.status !== "PENDING") {
    throw new ApiError(400, "Cette candidature a deja ete traitee");
  }

  return await prisma.mentorApplication.update({
    where: { id: applicationId },
    data: {
      status: "REJECTED",
      adminComment: adminComment || null,
    },
  });
};

module.exports = { apply, getMyApplication, getAllApplications, acceptApplication, rejectApplication };