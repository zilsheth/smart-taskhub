import { api } from "./api";

export type TaskStatus = "todo" | "in-progress" | "done";

export type Task = {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  projectId: string;
  createdAt?: string;
};

export async function createTask(payload: {
  projectId: string;
  title: string;
  description?: string;
}): Promise<Task> {
  const { data } = await api.post<{ task: Task }>("/tasks", payload);
  return data.task;
}

export async function getTasksByProject(projectId: string): Promise<Task[]> {
  const { data } = await api.get<{ tasks: Task[] }>(`/projects/${projectId}/tasks`);
  return data.tasks;
}

export async function updateTaskStatus(taskId: string, status: TaskStatus): Promise<Task> {
  const { data } = await api.patch<{ task: Task }>(`/tasks/${taskId}/status`, { status });
  return data.task;
}

export async function deleteTask(taskId: string): Promise<void> {
  await api.delete(`/tasks/${taskId}`);
}

export async function updateTask(taskId: string, payload: { title?: string; description?: string }): Promise<Task> {
  const { data } = await api.patch<{ task: Task }>(`/tasks/${taskId}`, payload);
  return data.task;
}
