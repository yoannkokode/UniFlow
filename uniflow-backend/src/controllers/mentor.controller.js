const mentorService = require("../services/mentor.service");
const { catchAsync } = require("../utils/catchAsync");
const { ApiResponse } = require("../utils/ApiResponse");

const createProfile = catchAsync(async (req, res) => {
  const { bio, competences } = req.body;
  const profile = await mentorService.createProfile(req.user.id, { bio, competences });
  res.status(201).json(ApiResponse.success("Profil mentor cree", profile));
});

const search = catchAsync(async (req, res) => {
  const { filiere, niveau } = req.query;
  const mentors = await mentorService.search(filiere, niveau);
  res.json(ApiResponse.success("Liste des mentors", mentors));
});

const getById = catchAsync(async (req, res) => {
  const mentor = await mentorService.getById(req.params.id);
  res.json(ApiResponse.success("Profil mentor", mentor));
});

const addReview = catchAsync(async (req, res) => {
  const { note, comment } = req.body;
  const review = await mentorService.addReview(req.params.id, req.user.id, { note, comment });
  res.status(201).json(ApiResponse.success("Avis ajoute", review));
});

const contact = catchAsync(async (req, res) => {
  const result = await mentorService.contactMentor(req.params.id, req.user);
  res.status(201).json(ApiResponse.success("Conversation creee avec le mentor", result));
});

const adminCreateProfile = catchAsync(async (req, res) => {
  const { email, bio, competences } = req.body;
  const profile = await mentorService.adminCreateProfile(email, { bio, competences });
  res.status(201).json(ApiResponse.success("Mentor cree par admin", profile));
});

const adminRemoveProfile = catchAsync(async (req, res) => {
  await mentorService.adminRemoveProfile(req.params.id);
  res.json(ApiResponse.success("Mentor retire"));
});

module.exports = { createProfile, search, getById, addReview, contact, adminCreateProfile, adminRemoveProfile };