const prisma = require("../config/database");
const { ApiError } = require("../utils/ApiError");

const getAll = async () => {
  return await prisma.filiere.findMany({ orderBy: { nom: "asc" } });
};

const create = async (data) => {
  const existing = await prisma.filiere.findUnique({ where: { nom: data.nom } });
  if (existing) throw new ApiError(400, "Cette filiere existe deja");

  return await prisma.filiere.create({
    data: {
      nom: data.nom,
      description: data.description || null,
    },
  });
};

const update = async (id, data) => {
  return await prisma.filiere.update({
    where: { id },
    data,
  });
};

const remove = async (id) => {
  return await prisma.filiere.delete({ where: { id } });
};

module.exports = { getAll, create, update, remove };