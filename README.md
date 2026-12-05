# Daileon-Copiloto
Assistente para celular 

# DAILEON COPILOTO
> O seu copiloto full‑stack com múltiplos agentes, RAG e interface PWA mobile‑first!

## 🎯 ESCOPO DO PROJETO
✅ Assistente de produtividade
✅ Orquestrador (Supervisor) + Agentes Especialistas: Leitor / Executor / Cobrador
✅ Sistema de contratos de tarefas (TaskContract) para não sair do escopo e controlar custos
✅ Human‑in‑the‑loop (aprovação obrigatória para ações críticas)
✅ RAG para ler a sua base de conhecimento
✅ Frontend PWA mobile‑first para você acessar pelo celular
✅ Sem jogos inclusos no escopo atual!

## 🧱 TECNOLOGIAS UTILIZADAS
- Backend: Spring Boot + Spring AI
- Frontend: React + Vite + PWA
- Banco de dados principal: MySQL
- Banco vetorial RAG: ChromaDB
- LLM: Gemini Free + fallback Ollama Local
- Hospedagem inicial de desenvolvimento: GitHub Codespaces

## 📋 REGRAS DOS 4 PILARES DOS AGENTES
1. Orquestrador Supervisor que gerencia toda a equipe
2. Contrato de Tarefa para cada trabalho enviado aos agentes
3. Freios de custo: máximo de 2 correções por tarefa
4. Auditoria Humana antes de qualquer ação de risco

## 🗺️ DIAGRAMA DA ARQUITETURA
```mermaid
flowchart TB
    Z[Celular - PWA] --> B[Frontend React Vite - HUD Daileon]
    A[Computador Desktop] --> B
    B --> C[API Spring Boot]
    C --> D[Agente Orquestrador Supervisor]
    D --> E[Agente Leitor]
    D --> F[Agente Executor]
    D --> G[Agente Cobrador]
    E --> H[(MySQL)]
    F --> H
    G --> H
    D --> I[(ChromaDB - Banco Vetorial RAG)]
    D --> J{LLM Principal Gemini Free}
    J --> K{Fallback Ollama Local}
```

## Executando o backend no Codespaces

Crie o Codespace pela branch `main` e aguarde a configuração do Dev Container. O ambiente inicia um serviço MySQL junto ao container Java. No terminal do Codespace, execute:

```bash
cd daileon-backend
./mvnw spring-boot:run
```

As credenciais e a URL locais de desenvolvimento são configuradas pelo Docker Compose em `.devcontainer/docker-compose.yml`.

Para usar o Gemini, crie `.env` na raiz do repositório com `GEMINI_API_KEY=sua-chave`. O Dev Container carrega essa variável para o backend; depois de criar ou alterar o arquivo, reconstrua/reabra o container e inicie o backend novamente.
