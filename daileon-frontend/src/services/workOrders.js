const codespacesHost = typeof window !== 'undefined' && window.location.hostname.endsWith('.app.github.dev')
  ? window.location.hostname.replace(/-5173(?=\.app\.github\.dev$)/, '-8080')
  : null
const API_BASE = import.meta.env.VITE_API_BASE_URL || (codespacesHost
  ? `${window.location.protocol}//${codespacesHost}`
  : 'http://localhost:8080')

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  })
  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(payload?.detail || payload?.message || `Falha na solicitação (${response.status})`)
  }
  return payload
}

export const listEquipment = () => request('/api/equipment')
export const createEquipment = (data) => request('/api/equipment', { method: 'POST', body: JSON.stringify(data) })
export const listWorkOrders = () => request('/api/work-orders')
export const createWorkOrder = (data) => request('/api/work-orders', { method: 'POST', body: JSON.stringify(data) })
export const addWorkOrderObservation = (id, note) => request(`/api/work-orders/${id}/notes`, { method: 'POST', body: JSON.stringify({ note }) })
export const changeWorkOrderStatus = (id, status, note) => request(`/api/work-orders/${id}/status`, {
  method: 'PATCH', body: JSON.stringify({ status, note })
})
