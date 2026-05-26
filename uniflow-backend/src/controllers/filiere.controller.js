const filiereService = require("../services/filiere.service");
const { catchAsync } = require("../utils/catchAsync");
const { ApiResponse } = require("../utils/ApiResponse");

const getAll = catchAsync(async (req, res) => {
  const filieres = await filiereService.getAll();
  res.json(ApiResponse.success("Liste des filieres", filieres));
});

const create = catchAsync(async (req, res) => {
  const filiere = await filiereService.create(req.body);
  res.status(201).json(ApiResponse.success("Filiere creee", filiere));
});

const update = catchAsync(async (req, res) => {
  const filiere = await filiereService.update(req.params.id, req.body);
  res.json(ApiResponse.success("Filiere modifiee", filiere));
});

const remove = catchAsync(async (req, res) => {
  await filiereService.remove(req.params.id);
  res.json(ApiResponse.success("Filiere supprimee"));
});

module.exports = { getAll, create, update, remove };