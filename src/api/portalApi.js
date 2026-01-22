/**
 * src/api/portalApi.js
 * --------------------
 * Token-based Board Member portal API client.
 *
 * Notes:
 * - The frontend (Vite) runs on http://localhost:5173
 * - The backend (FastAPI) runs on http://localhost:8000
 * - Ensure FastAPI CORS allows the frontend origin(s).
 *
 * Endpoints used:
 * - GET  /api/v1/portal/{token}
 * - GET  /api/v1/portal/{token}/responses
 * - POST /api/v1/portal/{token}/responses?finalize=true|false
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export async function portalLoad(token) {
  const r = await fetch(`${API_BASE}/api/v1/portal/${token}`);
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function portalGetResponses(token) {
  const r = await fetch(`${API_BASE}/api/v1/portal/${token}/responses`);
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function portalSubmitResponses(token, answers, finalize = true) {
  const url = `${API_BASE}/api/v1/portal/${token}/responses?finalize=${finalize ? "true" : "false"}`;
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ answers }),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}
