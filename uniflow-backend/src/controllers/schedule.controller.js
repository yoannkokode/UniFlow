const scheduleService = require("../services/schedule.service");
const { catchAsync } = require("../utils/catchAsync");
const { ApiResponse } = require("../utils/ApiResponse");

const getAll = catchAsync(async (req, res) => {
  const { filiere, niveau } = req.query;
  const schedules = await scheduleService.getAll(filiere, niveau);
  res.json(ApiResponse.success("Emplois du temps", schedules));
});

const getById = catchAsync(async (req, res) => {
  const schedule = await scheduleService.getById(req.params.id);
  res.json(ApiResponse.success("Detail emploi du temps", schedule));
});

const create = catchAsync(async (req, res) => {
  const schedule = await scheduleService.create(req.body);
  res.status(201).json(ApiResponse.success("Cours ajoute", schedule));
});

const update = catchAsync(async (req, res) => {
  const schedule = await scheduleService.update(req.params.id, req.body);
  res.json(ApiResponse.success("Cours modifie", schedule));
});

const remove = catchAsync(async (req, res) => {
  await scheduleService.remove(req.params.id);
  res.json(ApiResponse.success("Cours supprime"));
});

module.exports = { getAll, getById, create, update, remove };