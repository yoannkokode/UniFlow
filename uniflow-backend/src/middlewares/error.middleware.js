const { ApiResponse } = require("../utils/ApiResponse");

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  if (process.env.NODE_ENV !== "production") {
    console.error("Erreur :", err.message);
  }
  res.status(statusCode).json(
    ApiResponse.error(statusCode === 500 ? "Erreur interne du serveur" : err.message)
  );
};

module.exports = { errorHandler };