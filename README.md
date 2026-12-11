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
- Banco de dados para desenvolvimento compartilhado: PostgreSQL no Neon
- Banco local opcional: MySQL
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
    E --> H[(Neon PostgreSQL / MySQL local)]
    F --> H
    G --> H
    D --> I[(ChromaDB - Banco Vetorial RAG)]
    D --> J{LLM Principal Gemini Free}
    J --> K{Fallback Ollama Local}
```

## Banco de dados e execução do backend

O backend aceita MySQL local ou PostgreSQL no Neon pelas mesmas variáveis de ambiente em qualquer computador:

- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`

Para usar o branch **de desenvolvimento** do projeto Neon `blue-hill-54771111` (organização `org-winter-bird-52119497`), copie `.env.example` para `.env` na raiz e substitua os valores de exemplo pelos dados do branch de desenvolvimento:

```properties
SPRING_DATASOURCE_URL=jdbc:postgresql://<endpoint-do-branch>/<database>?sslmode=require
SPRING_DATASOURCE_USERNAME=<usuario-do-branch>
SPRING_DATASOURCE_PASSWORD=<senha-do-branch>
```

O parâmetro `sslmode=require` exige TLS no driver JDBC do PostgreSQL. Não use a URL ou credenciais de produção. `.env` está no `.gitignore`; nunca coloque credenciais no frontend. No GitHub Codespaces, configure essas três variáveis como Codespaces secrets e reconstrua/reabra o Dev Container para aplicá-las.

No notebook, configure as mesmas três variáveis no ambiente do processo que inicia o backend (por exemplo, nas variáveis de ambiente do terminal/IDE) e execute:

```bash
cd daileon-backend
./mvnw spring-boot:run
```

No Codespaces, crie o Codespace pela branch `main` e aguarde a configuração do Dev Container. Se as variáveis Neon não estiverem definidas, o Compose mantém o serviço MySQL local disponível e usa `daileon_db` nele.

O MySQL local existente não é removido e seus dados não são migrados automaticamente para PostgreSQL. Com `spring.jpa.hibernate.ddl-auto=update`, o Hibernate atualiza/cria o esquema no banco configurado; use somente o branch Neon de desenvolvimento para essa inicialização e planeje uma migração separada se precisar transferir dados existentes.

Para usar o Gemini, crie `.env` na raiz do repositório com `GEMINI_API_KEY=sua-chave`. O Dev Container carrega essa variável para o backend; depois de criar ou alterar o arquivo, reconstrua/reabra o container e inicie o backend novamente.
