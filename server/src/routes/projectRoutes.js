const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const { createProject, getMyProjects, updateProject, deleteProject} = require("../controllers/projectController");

const router = express.Router();

// /api/projects
router.get("/projects", requireAuth, getMyProjects);
router.post("/projects", requireAuth, createProject);
router.patch("/projects/:projectId", requireAuth, updateProject);
router.delete("/projects/:projectId", requireAuth, deleteProject);


module.exports = router;
