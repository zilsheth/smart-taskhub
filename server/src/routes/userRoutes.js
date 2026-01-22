const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const { getMe } = require("../controllers/userController");

const router = express.Router();

// GET /api/me
router.get("/me", requireAuth, getMe);

module.exports = router;
