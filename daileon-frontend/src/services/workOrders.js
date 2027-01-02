const API_BASE = ''

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  })
  const payload = await response.json().catch(() => null)
 if (!response.ok) {
  const error = new Error(
    payload?.detail || payload?.message || `Falha na solicitação (${response.status})`
  )
  error.status = response.status
  throw error
}
  return payload
}

export const listExternalMaintenances = (workOrderId) =>
  request(`/api/work-orders/${workOrderId}/external-maintenances`)

export const createExternalMaintenance = (workOrderId, data) =>
  request(`/api/work-orders/${workOrderId}/external-maintenances`, {
    method: 'POST',
    body: JSON.stringify(data)
  })

export const listEquipment = () => request('/api/equipment')
export const createEquipment = (data) => request('/api/equipment', { method: 'POST', body: JSON.stringify(data) })
export const listWorkOrders = () => request('/api/work-orders')
export const getWorkOrderAgenda = () => request('/api/work-orders/agenda')

export const createWorkOrder = (data, idempotencyKey) =>
  request('/api/work-orders', {
    method: 'POST',
    headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {},
    body: JSON.stringify(data)
  })

export const addWorkOrderObservation = (id, note, idempotencyKey) =>
  request(`/api/work-orders/${id}/notes`, {
    method: 'POST',
    headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {},
    body: JSON.stringify({ note })
  })
export const changeWorkOrderStatus = (id, status, note) => request(`/api/work-orders/${id}/status`, {
  method: 'PATCH', body: JSON.stringify({ status, note })
})

export const suggestWorkOrder = (description) =>
  request('/api/work-orders/suggestions', {
    method: 'POST',
    body: JSON.stringify({ description })
  })