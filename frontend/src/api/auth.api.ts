// src/api/auth.api.ts
import api from "./axios";

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  name?: string;
  email: string;
  password: string;
};

export async function apiLogin(payload: LoginPayload) {
  const res = await api.post("/auth/login", payload);
  return res.data;
}

export async function apiRegister(payload: RegisterPayload) {
  const res = await api.post("/auth/register", payload);
  return res.data;
}

// ✅ FIX: accepts string email and sends object to backend
export async function apiForgotPassword(email: string) {
  const res = await api.post("/auth/forgot-password", { email });
  return res.data;
}

export async function apiResetPassword(token: string, password: string) {
  const res = await api.post("/auth/reset-password", {
    token,
    password,
  });
  return res.data;
}
