const prisma = require("../config/database");
const { ApiError } = require("../utils/ApiError");

const getAll = async (filiere, niveau) => {
  const where = {};
  if (filiere) where.filiere = filiere;
  if (niveau) where.niveau = niveau;

  return await prisma.schedule.findMany({
    where,
    include: { room: true },
    orderBy: [{ jour: "asc" }, { heureDebut: "asc" }],
  });
};

const getById = async (id) => {
  const schedule = await prisma.schedule.findUnique({
    where: { id },
    include: { room: true },
  });
  if (!schedule) throw new ApiError(404, "Emploi du temps introuvable");
  return schedule;
};

const create = async (data) => {
  // Verifier que la salle existe
  const room = await prisma.room.findUnique({ where: { id: data.roomId } });
  if (!room) throw new ApiError(404, "Salle introuvable");

  // Verifier qu'il n'y a pas de conflit horaire dans la meme salle
  const conflict = await prisma.schedule.findFirst({
    where: {
      roomId: data.roomId,
      jour: data.jour,
      heureDebut: data.heureDebut,
    },
  });
  if (conflict) throw new ApiError(400, "Cette salle est deja occupee a ce creneau");

  return await prisma.schedule.create({
    data,
    include: { room: true },
  });
};

const update = async (id, data) => {
  await getById(id);
  return await prisma.schedule.update({
    where: { id },
    data,
    include: { room: true },
  });
};

const remove = async (id) => {
  await getById(id);
  return await prisma.schedule.delete({ where: { id } });
};

module.exports = { getAll, getById, create, update, remove };