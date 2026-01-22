// client/src/pages/ProjectTasksPage.tsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  createTask,
  deleteTask,
  getTasksByProject,
  type Task,
  type TaskStatus,
  updateTaskStatus,
  updateTask, // 
} from "../services/tasks";
import { clearSession } from "../services/auth";

export default function ProjectTasksPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const load = async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);

    try {
      const items = await getTasksByProject(projectId);
      setTasks(items);
    } catch (err: any) {
      const msg = err?.response?.data?.message || "Failed to load tasks";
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const grouped = useMemo(() => {
    const by: Record<TaskStatus, Task[]> = { todo: [], "in-progress": [], done: [] };
    for (const t of tasks) by[t.status].push(t);
    return by;
  }, [tasks]);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) return;

    setError(null);
    if (!title.trim()) {
      setError("Task title is required");
      return;
    }

    setCreating(true);
    try {
      const t = await createTask({
        projectId,
        title: title.trim(),
        description: description.trim(),
      });

      setTasks((prev) => [t, ...prev]);
      setTitle("");
      setDescription("");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to create task");
    } finally {
      setCreating(false);
    }
  };

  const move = async (taskId: string, status: TaskStatus) => {
    setError(null);
    try {
      const updated = await updateTaskStatus(taskId, status);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to update status");
    }
  };

const remove = async (taskId: string) => {
  const ok = window.confirm("Delete this task?");
  if (!ok) return;

  setError(null);
  try {
    await deleteTask(taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    if (editingId === taskId) cancelEdit();
  } catch (err: any) {
    setError(err?.response?.data?.message || "Failed to delete task");
  }
};


  const startEdit = (t: Task) => {
    setError(null);
    setEditingId(t.id);
    setEditTitle(t.title);
    setEditDesc(t.description || "");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
    setEditDesc("");
    setSavingEdit(false);
  };

  const saveEdit = async (taskId: string) => {
    setError(null);
    if (!editTitle.trim()) {
      setError("Task title cannot be empty");
      return;
    }

    setSavingEdit(true);
    try {
      const updated = await updateTask(taskId, {
        title: editTitle.trim(),
        description: editDesc.trim(),
      });

      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      cancelEdit();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to update task");
      setSavingEdit(false);
    }
  };

  const Column = ({ title, status }: { title: string; status: TaskStatus }) => (
    <div style={{ flex: 1, border: "1px solid #ddd", borderRadius: 12, padding: 12, minHeight: 240 }}>
      {/* ✅ Day 5: count */}
      <div style={{ fontWeight: 800, marginBottom: 10 }}>
        {title} ({grouped[status].length})
      </div>

      {grouped[status].length === 0 ? <div style={{ opacity: 0.7 }}>No tasks</div> : null}

      {grouped[status].map((t) => (
        <div key={t.id} style={{ border: "1px solid #eee", borderRadius: 10, padding: 10, marginBottom: 10 }}>
          {editingId === t.id ? (
            <div>
              <input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                style={{ width: "100%", padding: 8, marginBottom: 8 }}
                placeholder="Task title"
              />
              <textarea
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                style={{ width: "100%", padding: 8, minHeight: 70, marginBottom: 8 }}
                placeholder="Task description (optional)"
              />
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button onClick={() => saveEdit(t.id)} disabled={savingEdit}>
                  {savingEdit ? "Saving..." : "Save"}
                </button>
                <button onClick={cancelEdit} disabled={savingEdit}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <div style={{ fontWeight: 700 }}>{t.title}</div>
              {t.description ? <div style={{ marginTop: 6 }}>{t.description}</div> : null}

              <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                <button onClick={() => startEdit(t)}>Edit</button>

                {status !== "todo" && <button onClick={() => move(t.id, "todo")}>To Do</button>}
                {status !== "in-progress" && <button onClick={() => move(t.id, "in-progress")}>In Progress</button>}
                {status !== "done" && <button onClick={() => move(t.id, "done")}>Done</button>}

                <button onClick={() => remove(t.id)}>Delete</button>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
  
const location = useLocation();
const projectName = (location.state as any)?.projectName as string | undefined;


  return (
    <div style={{ padding: 24 }}>
      <button onClick={() => navigate("/projects")} style={{ marginBottom: 12 }}>
        ← Back to Projects
      </button>
      
      <h2>Tasks {projectName ? `— ${projectName}` : ""}</h2>


      <form onSubmit={onCreate} style={{ marginTop: 12, marginBottom: 18, maxWidth: 720 }}>
        <input
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ width: "100%", padding: 10, marginBottom: 8 }}
        />
        <textarea
          placeholder="Task description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{ width: "100%", padding: 10, minHeight: 70, marginBottom: 8 }}
        />
        <button type="submit" disabled={creating}>
          {creating ? "Creating..." : "Add Task"}
        </button>
      </form>

      {error && <p style={{ marginBottom: 12 }}>{error}</p>}

      {loading ? (
        <p>Loading tasks...</p>
      ) : (
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
          <Column title="To Do" status="todo" />
          <Column title="In Progress" status="in-progress" />
          <Column title="Done" status="done" />
        </div>
      )}
    </div>
  );
}
