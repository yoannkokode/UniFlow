const prisma = require("../config/database");
const { ApiError } = require("../utils/ApiError");

const getAll = async () => {
  return await prisma.room.findMany({
    orderBy: { batiment: "asc" },
  });
};

const getAvailable = async () => {
  return await prisma.room.findMany({
    where: { disponible: true },
    orderBy: { batiment: "asc" },
  });
};

const getById = async (id) => {
  const room = await prisma.room.findUnique({
    where: { id },
    include: { schedules: true },
  });
  if (!room) throw new ApiError(404, "Salle introuvable");
  return room;
};

const create = async (data) => {
  return await prisma.room.create({ data });
};

const update = async (id, data) => {
  await getById(id);
  return await prisma.room.update({
    where: { id },
    data,
  });
};

module.exports = { getAll, getAvailable, getById, create, update };