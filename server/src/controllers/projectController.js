const Project = require("../models/Project");
const Task = require("../models/Task");
const isValidObjectId = require("../utils/isValidObjectId");


exports.createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Project name is required" });
    }

    const project = await Project.create({
      name: name.trim(),
      description: description?.trim() || "",
      ownerId: req.user.id,
    });

    return res.status(201).json({
      project: {
        id: project._id,
        name: project.name,
        description: project.description,
        createdAt: project.createdAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({ ownerId: req.user.id })
      .sort({ createdAt: -1 })
      .select("_id name description createdAt");

    return res.json({
      projects: projects.map((p) => ({
        id: p._id,
        name: p.name,
        description: p.description,
        createdAt: p.createdAt,
      })),
    });
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, description } = req.body;

    if (name !== undefined && (!name || !name.trim())) {
      return res.status(400).json({ message: "Project name cannot be empty" });
    }

    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (description !== undefined) updates.description = description.trim();

    const project = await Project.findOneAndUpdate(
      { _id: projectId, ownerId: req.user.id },
      updates,
      { new: true }
    ).select("_id name description createdAt");

    if (!project) return res.status(404).json({ message: "Project not found" });

    return res.json({
      project: {
        id: project._id,
        name: project.name,
        description: project.description,
        createdAt: project.createdAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!isValidObjectId(projectId)) {
      return res.status(400).json({ message: "Invalid project id" });
    }

    // Ensure project belongs to this user
    const project = await Project.findOne({ _id: projectId, ownerId: req.user.id }).select("_id");
    if (!project) return res.status(404).json({ message: "Project not found" });

    // Cascade delete tasks
    await Task.deleteMany({ projectId, ownerId: req.user.id });

    // Delete project
    await Project.deleteOne({ _id: projectId, ownerId: req.user.id });

    return res.json({ message: "Project deleted" });
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};
