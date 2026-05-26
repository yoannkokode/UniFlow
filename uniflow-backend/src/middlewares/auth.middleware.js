const jwt = require("jsonwebtoken");
const prisma = require("../config/database");
const { ApiError } = require("../utils/ApiError");
const { catchAsync } = require("../utils/catchAsync");
const { AUTH_COOKIE_NAME } = require("../utils/cookies");

const protect = catchAsync(async (req, res, next) => {
  let token;

  if (req.cookies && req.cookies[AUTH_COOKIE_NAME]) {
    token = req.cookies[AUTH_COOKIE_NAME];
  } else if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    throw new ApiError(401, "Vous devez etre connecte");
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_key");

  const user = await prisma.user.findUnique({
    where: { id: decoded.id },
    select: { id: true, name: true, email: true, role: true, filiere: true, niveau: true, isPremium: true },
  });

  if (!user) {
    throw new ApiError(401, "Utilisateur introuvable");
  }

  req.user = user;
  next();
});

const adminOnly = (req, res, next) => {
  if (req.user.role !== "ADMIN") {
    throw new ApiError(403, "Acces reserve aux administrateurs");
  }
  next();
};

const premiumOnly = (req, res, next) => {
  if (!req.user.isPremium && req.user.role !== "DELEGUE" && req.user.role !== "ADMIN") {
    throw new ApiError(403, "Acces reserve aux membres premium");
  }
  next();
};

const delegueOnly = (req, res, next) => {
  if (req.user.role !== "DELEGUE" && req.user.role !== "ADMIN") {
    throw new ApiError(403, "Acces reserve aux delegues");
  }
  next();
};

module.exports = { protect, adminOnly, premiumOnly, delegueOnly };