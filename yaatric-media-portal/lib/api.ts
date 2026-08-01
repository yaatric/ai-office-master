// Central API service — relative paths in browser, fallback for server-side
const BASE = typeof window !== 'undefined' ? '' : (process.env.NEXT_PUBLIC_API_URL || '')

export async function apiFetch(path: string, options?: RequestInit) {
  const cleanPath = path.startsWith('http') ? path : (path.startsWith('/') ? path : `/${path}`)
  const url = cleanPath.startsWith('http') ? cleanPath : `${BASE}${cleanPath}`
  return fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  })
}

async function apiCall(path: string, options?: RequestInit) {
  const res = await apiFetch(path, options)
  const isJson = res.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await res.json() : null
  if (!res.ok) {
    throw new Error(data?.error || data?.message || `Server error (${res.status})`)
  }
  return data
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const api = {
  auth: {
    login: (email: string, password: string) =>
      apiCall('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    register: (name: string, email: string, password: string) =>
      apiCall('/api/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
    logout: () => apiCall('/api/auth/logout', { method: 'POST' }),
    me: () => apiCall('/api/auth/me'),
  },

  // ─── Projects ──────────────────────────────────────────────────────────────
  projects: {
    list: () => apiCall('/api/project/list'),
    get: (id: string) => apiCall(`/api/project/${id}`),
    create: (data: { name: string; filmName: string; category: string; duration: string; price?: number }) =>
      apiCall('/api/project/create', { method: 'POST', body: JSON.stringify(data) }),
    render: (projectId: string) =>
      apiCall('/api/project/render', { method: 'POST', body: JSON.stringify({ projectId }) }),
    status: (id: string) => apiCall(`/api/project/${id}/status`),
  },

  // ─── Scenes & Shots ────────────────────────────────────────────────────────
  scenes: {
    create: (projectId: string, sceneNumber: number) =>
      apiCall('/api/scene/create', { method: 'POST', body: JSON.stringify({ projectId, sceneNumber }) }),
    shots: (sceneId: string) => apiCall(`/api/scene/${sceneId}/shots`),
    lock: (sceneId: string) =>
      apiCall('/api/scene/lock', { method: 'POST', body: JSON.stringify({ sceneId }) }),

    // File upload (multipart — can't use apiCall)
    upload: async (projectId: string, sceneId: string, files: File[]) => {
      const form = new FormData()
      files.forEach((f) => form.append('shots', f))
      const res = await fetch(`${BASE}/api/upload/${projectId}/${sceneId}`, {
        method: 'POST',
        credentials: 'include',
        body: form,
      })
      const isJson = res.headers.get('content-type')?.includes('application/json')
      const data = isJson ? await res.json() : null
      if (!res.ok) throw new Error(data?.error || `Upload failed (${res.status})`)
      return data
    },
  },

  // ─── Rough Cut (Core IP) ───────────────────────────────────────────────────
  roughcut: {
    // Join selected shots into a preview
    join: (sceneId: string, selectedShotIds: string[]) =>
      apiCall('/api/roughcut/join', {
        method: 'POST',
        body: JSON.stringify({ sceneId, selectedShotIds }),
      }),

    // Generate thumbnail for a shot
    thumbnail: (shotId: string, rawPath: string) =>
      apiCall('/api/roughcut/thumbnail', {
        method: 'POST',
        body: JSON.stringify({ shotId, rawPath }),
      }),

    // Apply single cleanup step
    cleanup: (sceneId: string, action: 'remove_clap' | 'reduce_noise' | 'stabilize' | 'trim_silence') =>
      apiCall('/api/roughcut/cleanup', {
        method: 'POST',
        body: JSON.stringify({ sceneId, action }),
      }),
  },
}
