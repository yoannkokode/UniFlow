const authService = require("../services/auth.service");
const { catchAsync } = require("../utils/catchAsync");
const { ApiResponse } = require("../utils/ApiResponse");
const { setAuthCookie, clearAuthCookie } = require("../utils/cookies");

const register = catchAsync(async (req, res) => {
  const { name, email, password, filiere, niveau } = req.body;
  const { user, token } = await authService.register({ name, email, password, filiere, niveau });
  setAuthCookie(res, token);
  res.status(201).json(ApiResponse.success("Inscription reussie !", { user, token }));
});

const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await authService.login(email, password);
  setAuthCookie(res, token);
  res.status(200).json(ApiResponse.success("Connexion reussie !", { user, token }));
});

const logout = catchAsync(async (req, res) => {
  clearAuthCookie(res);
  res.json(ApiResponse.success("Deconnexion reussie"));
});

const me = catchAsync(async (req, res) => {
  res.json(ApiResponse.success("Utilisateur courant", { user: req.user }));
});

const forgotPassword = catchAsync(async (req, res) => {
  const { email } = req.body;
  const result = await authService.forgotPassword(email);
  res.json(ApiResponse.success(result.message));
});

const resetPassword = catchAsync(async (req, res) => {
  const { token, password } = req.body;
  const result = await authService.resetPassword(token, password);
  res.json(ApiResponse.success(result.message));
});

module.exports = { register, login, logout, me, forgotPassword, resetPassword };
