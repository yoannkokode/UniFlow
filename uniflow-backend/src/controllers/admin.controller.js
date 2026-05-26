const adminService = require("../services/admin.service");
const { catchAsync } = require("../utils/catchAsync");
const { ApiResponse } = require("../utils/ApiResponse");

const getDashboardStats = catchAsync(async (req, res) => {
  const stats = await adminService.getDashboardStats();
  res.json(ApiResponse.success("Statistiques dashboard", stats));
});

const getAllUsers = catchAsync(async (req, res) => {
  const users = await adminService.getAllUsers();
  res.json(ApiResponse.success("Liste des utilisateurs", users));
});

const updateUserRole = catchAsync(async (req, res) => {
  const user = await adminService.updateUserRole(req.params.id, req.body);
  res.json(ApiResponse.success("Utilisateur mis a jour", user));
});

const deleteUser = catchAsync(async (req, res) => {
  await adminService.deleteUser(req.params.id);
  res.json(ApiResponse.success("Utilisateur supprime"));
});

const toggleBlockUser = catchAsync(async (req, res) => {
  const user = await adminService.toggleBlockUser(req.params.id);
  res.json(ApiResponse.success(user.isBlocked ? "Utilisateur bloque" : "Utilisateur debloque", user));
});

const getRecentActivity = catchAsync(async (req, res) => {
  const activity = await adminService.getRecentActivity();
  res.json(ApiResponse.success("Activite recente", activity));
});

module.exports = { getDashboardStats, getAllUsers, updateUserRole, deleteUser, toggleBlockUser, getRecentActivity };