const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export async function createContract(userRequest, agreedScope) {
  const res = await fetch(`${API_BASE}/api/contracts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userRequest, agreedScope })
  });
  return res.json();
}

export async function getAllContracts() {
  const res = await fetch(`${API_BASE}/api/contracts`);
  return res.json();
}

export async function getContract(id) {
  const res = await fetch(`${API_BASE}/api/contracts/${id}`);
  return res.json();
}

export async function startOrchestration(id) {
  const res = await fetch(`${API_BASE}/api/orchestrator/start/${id}`, {
    method: "POST"
  });
  return res.json();
}

export async function updateContract(id, data) {
  const res = await fetch(`${API_BASE}/api/contracts/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return res.json();
}