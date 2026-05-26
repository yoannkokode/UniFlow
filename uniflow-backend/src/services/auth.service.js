const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const prisma = require("../config/database");
const { ApiError } = require("../utils/ApiError");
const emailService = require("./email.service");

const register = async ({ name, email, password, filiere, niveau }) => {
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new ApiError(400, "Cet email est deja utilise");
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword, filiere, niveau },
    select: { id: true, name: true, email: true, role: true, filiere: true, niveau: true, createdAt: true },
  });

  // Envoyer email de bienvenue (ne bloque pas si erreur)
  emailService.sendWelcomeEmail(user).catch((err) => {
    console.error("Erreur email bienvenue :", err.message);
  });

  const token = generateToken(user.id);
  return { user, token };
};

const login = async (email, password) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new ApiError(401, "Email ou mot de passe incorrect");

  if (user.isBlocked) {
    throw new ApiError(403, "Votre compte a ete bloque. Contactez l administration.");
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) throw new ApiError(401, "Email ou mot de passe incorrect");
  const token = generateToken(user.id);
  const { password: _, ...userWithoutPassword } = user;
  return { user: userWithoutPassword, token };
};

// Demande de reinitialisation de mot de passe
const forgotPassword = async (email) => {
  const user = await prisma.user.findUnique({ where: { email } });
  
  // Pour la securite, on ne revele pas si l'email existe ou pas
  if (!user) {
    return { message: "Si cet email existe, un lien a ete envoye." };
  }

  // Generer un token aleatoire de 64 caracteres
  const resetToken = crypto.randomBytes(32).toString("hex");
  const resetTokenExpiry = new Date(Date.now() + 3600000); // expire dans 1 heure

  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken, resetTokenExpiry },
  });

  // Envoyer l'email avec le lien
  try {
    await emailService.sendPasswordResetEmail(user, resetToken);
  } catch (err) {
    console.error("Erreur envoi email reset :", err.message);
    throw new ApiError(500, "Impossible d envoyer l email. Reessaye plus tard.");
  }

  return { message: "Si cet email existe, un lien a ete envoye." };
};

// Reinitialiser le mot de passe avec le token
const resetPassword = async (token, newPassword) => {
  const user = await prisma.user.findFirst({
    where: {
      resetToken: token,
      resetTokenExpiry: { gt: new Date() },
    },
  });

  if (!user) {
    throw new ApiError(400, "Lien invalide ou expire. Refais une demande.");
  }

  if (newPassword.length < 6) {
    throw new ApiError(400, "Le mot de passe doit faire au moins 6 caracteres");
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      resetToken: null,
      resetTokenExpiry: null,
    },
  });

  return { message: "Mot de passe reinitialise avec succes" };
};

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || "secret_key", { expiresIn: "7d" });
};

module.exports = { register, login, forgotPassword, resetPassword };