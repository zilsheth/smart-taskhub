import { api } from "./api";

export type Project = {
  id: string;
  name: string;
  description?: string;
  createdAt?: string;
};

export async function createProject(payload: {
  name: string;
  description?: string;
}): Promise<Project> {
  const { data } = await api.post<{ project: Project }>("/projects", payload);
  return data.project;
}

export async function getMyProjects(): Promise<Project[]> {
  const { data } = await api.get<{ projects: Project[] }>("/projects");
  return data.projects;
}

export async function deleteProject(projectId: string): Promise<void> {
  await api.delete(`/projects/${projectId}`);
}
