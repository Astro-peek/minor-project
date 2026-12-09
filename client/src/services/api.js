const TOKEN_KEY = "civicshield_jwt";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(payload?.message || `Request failed (${res.status})`);
  }
  return payload;
}

export const api = {
  // Auth
  login: (data) => request("/api/auth/login", { method: "POST", body: JSON.stringify(data) }),
  register: (data) => request("/api/auth/register", { method: "POST", body: JSON.stringify(data) }),
  getMe: () => request("/api/auth/me"),
  updateProfile: (data) => request("/api/auth/profile", { method: "PUT", body: JSON.stringify(data) }),
  verifyDigiLocker: (data) =>
    request("/api/auth/digilocker-verify", { method: "POST", body: JSON.stringify(data) }),

  // Schemes
  listSchemes: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.category && params.category !== "All") qs.set("category", params.category);
    if (params.q) qs.set("q", params.q);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request(`/api/schemes${suffix}`);
  },
  matchSchemes: (profile) =>
    request("/api/schemes/match", { method: "POST", body: JSON.stringify(profile) }),

  // Applications
  listApplications: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.status) qs.set("status", params.status);
    if (params.scope) qs.set("scope", params.scope);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request(`/api/applications${suffix}`);
  },
  getApplication: (id) => request(`/api/applications/${id}`),
  createApplication: (formData) =>
    request("/api/applications", { method: "POST", body: formData }),
  updateApplicationStage: (id, data) =>
    request(`/api/applications/${id}/stage`, { method: "PATCH", body: JSON.stringify(data) }),
  uploadChecklistDoc: (appId, docId, formData) =>
    request(`/api/applications/${appId}/documents/${docId}`, { method: "PATCH", body: formData }),

  // Complaints
  listComplaints: () => request("/api/complaints"),
  createComplaint: (data) =>
    request("/api/complaints", { method: "POST", body: JSON.stringify(data) }),
  updateComplaintStatus: (id, data) =>
    request(`/api/complaints/${id}`, { method: "PATCH", body: JSON.stringify(data) }),

  // Bilingual Assistant
  chatAssistant: (data) =>
    request("/api/assistant/chat", { method: "POST", body: JSON.stringify(data) }),
};
