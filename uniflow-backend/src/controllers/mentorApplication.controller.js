const service = require("../services/mentorApplication.service");
const { catchAsync } = require("../utils/catchAsync");
const { ApiResponse } = require("../utils/ApiResponse");

const apply = catchAsync(async (req, res) => {
  const application = await service.apply(req.user.id, req.body);
  res.status(201).json(ApiResponse.success("Candidature envoyee !", application));
});

const getMyApplication = catchAsync(async (req, res) => {
  const application = await service.getMyApplication(req.user.id);
  res.json(ApiResponse.success("Ma candidature", application));
});

const getAllApplications = catchAsync(async (req, res) => {
  const applications = await service.getAllApplications();
  res.json(ApiResponse.success("Toutes les candidatures", applications));
});

const acceptApplication = catchAsync(async (req, res) => {
  const application = await service.acceptApplication(req.params.id, req.body.adminComment);
  res.json(ApiResponse.success("Candidature acceptee ! Le mentor est actif", application));
});

const rejectApplication = catchAsync(async (req, res) => {
  const application = await service.rejectApplication(req.params.id, req.body.adminComment);
  res.json(ApiResponse.success("Candidature refusee", application));
});

module.exports = { apply, getMyApplication, getAllApplications, acceptApplication, rejectApplication };