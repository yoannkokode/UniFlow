const roomService = require("../services/room.service");
const { catchAsync } = require("../utils/catchAsync");
const { ApiResponse } = require("../utils/ApiResponse");

const getAll = catchAsync(async (req, res) => {
  const rooms = await roomService.getAll();
  res.json(ApiResponse.success("Liste des salles", rooms));
});

const getAvailable = catchAsync(async (req, res) => {
  const rooms = await roomService.getAvailable();
  res.json(ApiResponse.success("Salles disponibles", rooms));
});

const getById = catchAsync(async (req, res) => {
  const room = await roomService.getById(req.params.id);
  res.json(ApiResponse.success("Detail de la salle", room));
});

const create = catchAsync(async (req, res) => {
  const { nom, batiment, capacite } = req.body;
  const room = await roomService.create({ nom, batiment, capacite });
  res.status(201).json(ApiResponse.success("Salle creee", room));
});

const update = catchAsync(async (req, res) => {
  const room = await roomService.update(req.params.id, req.body);
  res.json(ApiResponse.success("Salle modifiee", room));
});

module.exports = { getAll, getAvailable, getById, create, update };