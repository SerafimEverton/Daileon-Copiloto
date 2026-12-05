const API_URL = "http://localhost:8080/api";

export async function criarContrato(userRequest, agreedScope) {
  const resposta = await fetch(`${API_URL}/contracts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userRequest, agreedScope })
  });
  return resposta.json();
}

export async function atualizarStatusContrato(id, status) {
  const resposta = await fetch(`${API_URL}/contracts/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status })
  });
  return resposta.json();
}

export async function iniciarOrquestrador(id) {
  const resposta = await fetch(`${API_URL}/orchestrator/start/${id}`, {
    method: "POST"
  });
  return resposta.json();
}