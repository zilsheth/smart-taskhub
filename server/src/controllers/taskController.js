const Task = require("../models/Task");
const Project = require("../models/Project");

async function ensureProjectOwnership(projectId, ownerId) {
  const project = await Project.findOne({ _id: projectId, ownerId }).select("_id");
  return project;
}

exports.createTask = async (req, res) => {
  try {
    const { projectId, title, description } = req.body;

    if (!projectId) return res.status(400).json({ message: "projectId is required" });
    if (!title || !title.trim()) return res.status(400).json({ message: "title is required" });

    const project = await ensureProjectOwnership(projectId, req.user.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const task = await Task.create({
      projectId,
      title: title.trim(),
      description: description?.trim() || "",
      ownerId: req.user.id,
      status: "todo",
    });

    return res.status(201).json({
      task: {
        id: task._id,
        title: task.title,
        description: task.description,
        status: task.status,
        projectId: task.projectId,
        createdAt: task.createdAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.getTasksByProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    if (!projectId) return res.status(400).json({ message: "projectId is required" });

    const project = await ensureProjectOwnership(projectId, req.user.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const tasks = await Task.find({ projectId, ownerId: req.user.id })
      .sort({ createdAt: -1 })
      .select("_id title description status projectId createdAt");

    return res.json({
      tasks: tasks.map((t) => ({
        id: t._id,
        title: t.title,
        description: t.description,
        status: t.status,
        projectId: t.projectId,
        createdAt: t.createdAt,
      })),
    });
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.updateTaskStatus = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body;

    if (!["todo", "in-progress", "done"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const task = await Task.findOneAndUpdate(
      { _id: taskId, ownerId: req.user.id },
      { status },
      { new: true }
    ).select("_id title description status projectId createdAt");

    if (!task) return res.status(404).json({ message: "Task not found" });

    return res.json({
      task: {
        id: task._id,
        title: task.title,
        description: task.description,
        status: task.status,
        projectId: task.projectId,
        createdAt: task.createdAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    const deleted = await Task.findOneAndDelete({ _id: taskId, ownerId: req.user.id });
    if (!deleted) return res.status(404).json({ message: "Task not found" });

    return res.json({ message: "Task deleted" });
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { title, description } = req.body;

    if (title !== undefined && (!title || !title.trim())) {
      return res.status(400).json({ message: "title cannot be empty" });
    }

    const updates = {};
    if (title !== undefined) updates.title = title.trim();
    if (description !== undefined) updates.description = description.trim();

    const task = await Task.findOneAndUpdate(
      { _id: taskId, ownerId: req.user.id },
      updates,
      { new: true }
    ).select("_id title description status projectId createdAt");

    if (!task) return res.status(404).json({ message: "Task not found" });

    return res.json({
      task: {
        id: task._id,
        title: task.title,
        description: task.description,
        status: task.status,
        projectId: task.projectId,
        createdAt: task.createdAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

