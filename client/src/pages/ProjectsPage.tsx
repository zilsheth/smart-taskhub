import { useEffect, useState } from "react";
import { createProject, getMyProjects, type Project, deleteProject } from "../services/projects";
import { useNavigate } from "react-router-dom";
import { clearSession } from "../services/auth";

export default function ProjectsPage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await getMyProjects();
      setProjects(items);
    } catch (err: any) {
      const msg = err?.response?.data?.message || "Failed to load projects";
      setError(msg);

      // If token is invalid/expired, force relogin
      if (err?.response?.status === 401) {
        clearSession();
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Project name is required");
      return;
    }

    setCreating(true);
    try {
      const newProject = await createProject({
        name: name.trim(),
        description: description.trim(),
      });

      setProjects((prev) => [newProject, ...prev]);
      setName("");
      setDescription("");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to create project");
    } finally {
      setCreating(false);
    }
  };

  const onDeleteProject = async (projectId: string) => {
  const ok = window.confirm("Delete this project? This will also delete all tasks in it.");
  if (!ok) return;

  setError(null);
  try {
    await deleteProject(projectId);
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
  } catch (err: any) {
    setError(err?.response?.data?.message || "Failed to delete project");
  }
};

  return (
    <div style={{ padding: 24, maxWidth: 720 }}>
      <h2>Projects</h2>

      <form onSubmit={onCreate} style={{ marginTop: 12, marginBottom: 24 }}>
        <div style={{ marginBottom: 8 }}>
          <input
            placeholder="Project name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ width: "100%", padding: 10 }}
          />
        </div>

        <div style={{ marginBottom: 8 }}>
          <textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ width: "100%", padding: 10, minHeight: 80 }}
          />
        </div>

        <button type="submit" disabled={creating}>
          {creating ? "Creating..." : "Create Project"}
        </button>
      </form>

      {error && <p style={{ marginBottom: 12 }}>{error}</p>}

      {loading ? (
        <p>Loading projects...</p>
      ) : projects.length === 0 ? (
        <p>No projects yet. Create your first one.</p>
      ) : (
        <div>
          {projects.map((p) => (
            <div
              key={p.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: 10,
                padding: 12,
                marginBottom: 10,
              }}
            >
              <div style={{ fontWeight: 700 }}>{p.name}</div>
              {p.description ? <div style={{ marginTop: 6 }}>{p.description}</div> : null}
              {p.createdAt ? (
                <div style={{ marginTop: 8, fontSize: 12, opacity: 0.75 }}>
                  Created: {new Date(p.createdAt).toLocaleString()}
                </div>
              ) : null}
              <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                <button onClick={() => navigate(`/projects/${p.id}`, { state: { projectName: p.name } })}>
                  View Tasks
                </button>

                <button onClick={() => onDeleteProject(p.id)}>
                  Delete
                </button>
              </div>

            </div>
            
          ))}
          
        </div>
      )}
    </div>
  );
}
