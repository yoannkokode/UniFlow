const express = require("express");
const router = express.Router();
const filiereController = require("../controllers/filiere.controller");
const { protect, adminOnly } = require("../middlewares/auth.middleware");

// Tout le monde peut consulter la liste des filieres
router.get("/", filiereController.getAll);

// Seul l'admin peut en creer / modifier / supprimer
router.post("/", protect, adminOnly, filiereController.create);
router.put("/:id", protect, adminOnly, filiereController.update);
router.delete("/:id", protect, adminOnly, filiereController.remove);

module.exports = router;