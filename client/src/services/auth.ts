import { api } from "./api";

export type AuthResponse = {
  user: { id: string; name: string; email: string };
  accessToken: string;
  refreshToken: string;
};

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/register", payload);
  return data;
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/login", payload);
  return data;
}

export function saveSession(data: AuthResponse) {
  localStorage.setItem("accessToken", data.accessToken);
  localStorage.setItem("refreshToken", data.refreshToken);
  localStorage.setItem("user", JSON.stringify(data.user));
}

export function clearSession() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
}

export function isAuthenticated(): boolean {
  return Boolean(localStorage.getItem("accessToken"));
}

export type MeResponse = {
  user: { id: string; name: string; email: string; createdAt?: string };
};

export async function fetchMe(): Promise<MeResponse> {
  const { data } = await api.get<MeResponse>("/me");
  return data;
}
