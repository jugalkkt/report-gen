import { createClient } from "./supabase/client";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

async function authHeaders(): Promise<Record<string, string>> {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return {};
  return { Authorization: `Bearer ${session.access_token}` };
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const headers = await authHeaders();
  const res = await fetch(`${BACKEND}${path}`, {
    ...init,
    headers: { ...headers, ...(init.headers ?? {}) },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `API error ${res.status}`);
  }
  return res.json();
}

export async function apiUpload(path: string, formData: FormData) {
  const headers = await authHeaders();
  const res = await fetch(`${BACKEND}${path}`, {
    method: "POST",
    headers,  // no Content-Type — browser sets multipart boundary automatically
    body: formData,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Upload error ${res.status}`);
  }
  return res.json();
}
