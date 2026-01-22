const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const {
  createTask,
  getTasksByProject,
  updateTaskStatus,
  deleteTask,
  updateTask 
} = require("../controllers/taskController");

const router = express.Router();

// Create a task
router.post("/tasks", requireAuth, createTask);

// Get tasks for a project
router.get("/projects/:projectId/tasks", requireAuth, getTasksByProject);

// Update task status
router.patch("/tasks/:taskId/status", requireAuth, updateTaskStatus);

//Update Task
router.patch("/tasks/:taskId", requireAuth, updateTask);

// Delete task
router.delete("/tasks/:taskId", requireAuth, deleteTask);

module.exports = router;
