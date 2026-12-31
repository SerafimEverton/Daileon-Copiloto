# Daileon-Copiloto — Guia de andamento e retomada

> **Objetivo:** manter uma referência única, prática e versionável do que foi construído, do estado conhecido do trabalho, das decisões importantes e do próximo caminho. Este documento destina-se a ser incluído no repositório do projeto e atualizado ao fim de cada sessão de trabalho.
>
> **Projeto:** [Daileon-Copiloto](https://github.com/SerafimEverton/Daileon-Copiloto)
> **Responsável:** Everton (SerafimEverton)
> **Data desta consolidação:** 31/12/2026
> **Última atividade técnica registrada:** 31/12/2026
> **Estado conhecido do repositório:** branch `main`; último commit confirmado: `9a929f3` (`feat: sincroniza rascunhos de OS ao voltar online`). A implementação da sincronização foi publicada; a atualização atual do diagrama está pendente de commit.

---

## 1. Resumo executivo

O Daileon-Copiloto é uma aplicação web para apoiar o controle de equipamentos e ordens de serviço (OS), com histórico operacional, agenda de manutenção, manutenção externa, sugestões assistidas por IA, integração manual com Obsidian e identificação de equipamento por QR Code.

As fases **1 a 6 (QR)** foram concluídas e publicadas, conforme o histórico disponível. A continuação da Fase 6, voltada a uso offline, está implementada: há cache local, idempotência na criação de OS, armazenamento/exibição de rascunhos e sincronização automática, publicada em `9a929f3`.

**Atenção ao retomar:** o teste manual de ficar offline e sincronizar ao reconectar funcionou. O próximo passo é concluir e publicar a atualização do diagrama principal; essa atualização do guia ainda está pendente de commit.

### Indicador de andamento

| Área | Situação conhecida | Próxima evidência necessária |
|---|---|---|
| Fases 1–5 | Concluídas e publicadas | Nenhuma, salvo regressão |
| QR de equipamento (Fase 6) | Concluída e publicada (`1822c7b`) | QR atual usa URL temporária do Codespaces; não imprimir etiquetas definitivas |
| Backend offline: idempotência | Implementada; 15 testes Maven passaram em 31/12/2026 | Verificar migração/coluna no ambiente de desenvolvimento |
| Frontend offline: cache e rascunhos | Implementados; build passou em 31/12/2026 | Nenhuma validação pendente desta etapa |
| Sincronização automática | Implementada, testada manualmente e publicada em `9a929f3` | Nenhuma validação pendente desta etapa |
| Diagrama principal | Atualização pendente de commit | Concluir e publicar a atualização do diagrama |

---

## 2. O que o sistema já contempla

Com base no histórico da conversa — não em uma inspeção atual do repositório — as entregas são:

1. **Ordens de Serviço e histórico:** abertura de OS associada a equipamento, visualização e acompanhamento do histórico de eventos/status.
2. **Manutenção externa e peças:** registro de prestador, serviço e descrição de peças utilizadas, vinculados à OS.
3. **Agenda e alertas:** agrupamento de OS atrasadas, para hoje e próximas; aviso de OS atrasadas.
4. **IA básica:** sugestão de descrição/prioridade para uma OS a partir da descrição fornecida. A sugestão deve ser revisada por uma pessoa antes de ser usada.
5. **Integração com Obsidian:** exportação de uma OS para Markdown, para organização manual no vault.
6. **QR Code:** QR por equipamento que abre a ficha correspondente na aplicação e mostra as OS vinculadas, com ação para abrir uma OS específica.
7. **Offline — sincronização implementada:** cache local de equipamentos/OS/agenda, chave de idempotência para criação, rascunhos locais e sincronização automática testada manualmente.

### Linha do tempo por fase

```mermaid
timeline
    title Evolução registrada do Daileon-Copiloto
    Fase 1 : Ordens de Serviço e histórico
    Fase 2 : Manutenção externa e peças
    Fase 3 : Agenda e alertas
    Fase 4 : Sugestões básicas com IA
    Fase 5 : Exportação Markdown para Obsidian
    Fase 6 : QR Code por equipamento — publicada em 1822c7b
    Fase 6, continuação : Offline — idempotência, cache, rascunhos e sincronização publicada em 9a929f3
    Próxima etapa : Concluir e publicar a atualização do diagrama principal
```

> O diagrama mostra a ordem das fases, não datas de entrega. Datas individuais não foram inventadas porque não estão disponíveis no histórico consolidado.

---

## 3. Arquitetura e fluxo de dados

### Componentes conhecidos

- **Frontend:** React 19.3.1 e Vite 8.4.x, pasta `daileon-frontend/`.
- **Backend:** Java 21, Spring Boot 3.3.0 e Maven, pasta `daileon-backend/`.
- **Banco:** PostgreSQL no Neon; branch de desenvolvimento registrada como `daileon-dev`, separada de `production`.
- **IA:** Gemini Free, configurada por variáveis de ambiente. Não enviar dados pessoais/de pacientes à IA.
- **Obsidian:** exportação de Markdown para importação/organização no vault; não é uma sincronização bidirecional automática.
- **Offline no navegador:** IndexedDB nativo (`daileon-offline`), com stores `snapshots` e `drafts`; não armazenar credenciais, tokens ou segredos ali.

```mermaid
flowchart LR

subgraph Client["Frontend React / Vite"]
    UI["Interface Daileon"]
    Sync["Sincronizador de rascunhos"]
    IDB[("IndexedDB: snapshots e drafts")]

    UI -->|"Lê e salva cache e rascunhos"| IDB
    IDB -->|"Rascunhos pendentes"| Sync
    UI -->|"Inicialização online ou evento online"| Sync
    Sync -->|"Sucesso: remove o rascunho"| IDB
    Sync -->|"Falha: conserva o rascunho pendente"| IDB
    Sync -->|"Atualiza OS e agenda após sucesso"| UI
end

User["Pessoa usuária"] --> UI
UI -->|"Consultas e operações REST /api"| API["Backend Spring Boot"]
Sync -->|"Reenvia OS com o mesmo Idempotency-Key (UUID)"| API
API --> DB[("PostgreSQL no Neon")]
API -->|"Confirmação da criação ou OS já existente"| Sync

UI -->|"Sugestão de texto, sem dados pessoais"| Gemini["Gemini Free"]
UI -->|"Exporta Markdown"| Obsidian["Vault Obsidian"]
QR["QR do equipamento"] -->|"Abre a ficha pelo URL da aplicação"| UI
```

### Fluxo offline

```mermaid
flowchart TD
    A[Pessoa preenche uma OS] --> B{Servidor acessível?}
    B -->|Sim| C[Enviar com Idempotency-Key UUID]
    C --> D{Servidor confirmou?}
    D -->|Sim| E[Atualizar dados e agenda]
    D -->|Não / resposta incerta| F[Guardar rascunho no IndexedDB]
    B -->|Não| F
    F --> G[Exibir como Aguardando sincronização]
    G --> H{Conexão voltou?}
    H -->|Ainda não| G
    H -->|Sim| I[Reenviar com o mesmo UUID]
    I --> J{Confirmação do servidor?}
    J -->|Sim| K[Apagar rascunho local e atualizar lista]
    J -->|Não| G
```

**Importante:** a sincronização é tentada ao abrir o app quando há conexão e quando a conexão retorna. O mesmo UUID é reutilizado em novas tentativas para evitar duplicidade.

---

## 4. Estado técnico detalhado da continuação offline

### Backend — idempotência

Alterações registradas como parte da implementação offline:

- `WorkOrder.java`: campo `clientRequestId` do tipo `UUID`, coluna `client_request_id` única e não atualizável; construtor compatível com o novo campo e getter.
- `WorkOrderRepository.java`: busca por `clientRequestId`.
- `WorkOrderService.java`: criação com chave opcional; se a chave já existir, retorna a OS existente sem salvar uma nova.
- `WorkOrderController.java`: recebe `Idempotency-Key` opcional, mantendo compatibilidade com clientes antigos.
- `WorkOrderServiceTest.java`: teste para chave repetida.
- **Validação registrada:** 15 testes Maven passaram (0 falhas), incluindo o teste de idempotência.
- A configuração Hibernate `ddl-auto=update` foi indicada como responsável por criar a coluna na inicialização, mas a criação real da coluna no Neon deve ser confirmada apenas no ambiente `daileon-dev`. Não executar mutações em `production`.

### Frontend — cache e rascunhos

Alterações implementadas:

- `src/services/workOrders.js`: `createWorkOrder(data, idempotencyKey)` pode enviar o cabeçalho `Idempotency-Key`.
- `src/services/offlineStore.js`: banco IndexedDB `daileon-offline` v1; stores `snapshots` e `drafts`; funções `saveSnapshot`, `loadSnapshot`, `saveDraft`, `loadDrafts` e `deleteDraft`.
- `src/components/EquipmentOrders.jsx`:
  - cache de equipamentos, OS e agenda com recuperação quando as chamadas à API falham;
  - indicador `isOnline` baseado em `navigator.onLine` e listeners `online`/`offline`;
  - restauração dos rascunhos salvos;
  - criação de UUID ao submeter uma OS;
  - salvamento do rascunho no IndexedDB em caso de falha/ausência de conexão;
  - exibição separada de rascunhos com aviso “ainda não registrado no servidor” e contagem na aba de OS;
  - função `syncPendingDrafts()` para tentar enviar os rascunhos pendentes;
  - tentativa de sincronização ao abrir o app com conexão e quando a conexão retorna;
  - repetição do envio com o mesmo UUID (`clientRequestId`) como chave de idempotência;
  - remoção do rascunho local somente após resposta bem-sucedida do servidor.

**Validações em 31/12/2026:** `git diff --check` passou; os 15 testes Maven passaram; o build do frontend passou; e o teste manual de ficar offline e sincronizar ao reconectar funcionou.

**Observações técnicas:** `navigator.onLine` é um sinal aproximado de conectividade, não prova que o backend está acessível; o fluxo também deve lidar com falhas reais de requisição. A coluna `client_request_id` no Neon deve ser confirmada somente no ambiente `daileon-dev`; não executar mutações em `production`.

### Política de conflitos aprovada em 31/12/2026

- **Status da OS:** alterações somente online; não permitir mudança de status offline.
- **Observações:** quando houver suporte offline, tratá-las como acréscimos independentes, cada um com UUID próprio. Na sincronização, preservar as observações existentes e evitar duplicatas; nunca substituir o texto já registrado.
- **Conflito de status:** atualizar a OS com o estado do servidor e pedir à pessoa que decida novamente. Não aplicar automaticamente a regra “a última alteração vence”.

A criação de OS offline permanece disponível conforme a implementação publicada em `9a929f3`. Esta política ainda precisa ser implementada para observações; por enquanto, elas e as mudanças de status devem permanecer online.

---

## 5. Próximas etapas — ordem recomendada

### Etapa 1 — concluir e publicar a atualização do diagrama

```bash
git status -sb
git --no-pager log -1 --oneline
git diff --check
git diff -- DAILEON-STATUS-PROJETO.md
```

Revisar se o diagrama principal está dentro de cercas Mermaid e preparar somente a atualização do guia para commit. Não incluir `Daileon-Observacoes-Independentes.patch` nem outros arquivos desconhecidos.

### Etapa 2 — preparação antes de uso real

- Confirmar no backend e no ambiente `daileon-dev` a coluna `client_request_id` e a restrição única.
- Não usar dados de pacientes nem segredos nos testes ou em solicitações à IA.

Itens de segurança/operação já levantados e ainda não confirmados como resolvidos:

- implementar autenticação/autorização da API;
- testar backup e recuperação do banco;
- garantir que dados pessoais/de pacientes não sejam enviados ao Gemini Free;
- revisar requisitos de retenção documental aplicáveis (o histórico menciona RDC 509/2021 e retenção mínima de 5 anos; confirmar a aplicação ao contexto e à política institucional antes de tomar isso como requisito jurídico definitivo);
- substituir URL temporária do Codespaces antes de imprimir QR em etiquetas definitivas;
- manter as portas 5173 e 8080 como **Private**; não tornar públicas para contornar problemas de acesso.

---

## 6. Linha de commits conhecida

| Commit | Entrega registrada |
|---|---|
| `0c77017` / `bc7114b` | Fase 3 — agenda e alertas |
| `9ed1a10` | Fase 4 — recursos de sugestão por IA e DTOs/serviço associados |
| `9ef8860` | Fase 5 — integração/exportação para Obsidian |
| `1822c7b` | Fase 6 — QR Code do equipamento |
| `0aa4cae` | Fase 6 (continuação) — suporte a rascunhos offline |
| `9a929f3` | Sincronização de rascunhos de OS ao voltar online |

As fases 1 e 2 estão marcadas como concluídas, mas os hashes de seus commits não constam no resumo atual.

---

## 7. Comandos e convenções de trabalho

### Execução local no Codespaces

- Backend (porta 8080):

```bash
(cd daileon-backend && ./mvnw spring-boot:run)
```

- Frontend (porta 5173), em outro terminal:

```bash
npm --prefix daileon-frontend run dev -- --host 0.0.0.0
```

- Em conflito de processo/lock do Vite, o histórico recomenda `--bypass-lock` somente se necessário.
- A Vite faz proxy de `/api` para o Spring em `http://localhost:8080`.

### Regras de segurança e integridade

- Recursos gratuitos são requisito do projeto.
- Não colar senhas, tokens, chaves, cookies de sessão ou URLs completas sensíveis no chat ou em commits.
- Não guardar credenciais/tokens no IndexedDB.
- Usar somente a branch de desenvolvimento `daileon-dev` para validações/mutações de banco; nunca executar exclusão ou mutação SQL em `production`.
- Não expor publicamente as portas do Codespaces.
- Não incluir segredos ou dados pessoais em commits.
- Fazer mudanças delicadas com edição guiada/revisada, não aplicar patches prontos sem revisão.
- Validar cada etapa antes de avançar: `git diff --check`, testes Maven e build frontend, conforme o tipo de alteração.

### Arquivos relevantes para a continuação offline

**Backend:**

- `daileon-backend/src/main/java/com/example/daileoncopiloto/entity/WorkOrder.java`
- `daileon-backend/src/main/java/com/example/daileoncopiloto/repository/WorkOrderRepository.java`
- `daileon-backend/src/main/java/com/example/daileoncopiloto/service/WorkOrderService.java`
- `daileon-backend/src/main/java/com/example/daileoncopiloto/controller/WorkOrderController.java`
- `daileon-backend/src/test/java/com/example/daileoncopiloto/service/WorkOrderServiceTest.java`

**Frontend:**

- `daileon-frontend/src/services/workOrders.js`
- `daileon-frontend/src/services/offlineStore.js`
- `daileon-frontend/src/components/EquipmentOrders.jsx`

---

## 8. Problemas e limitações conhecidos

| Item | Situação registrada | Orientação ao retomar |
|---|---|---|
| Alterações offline de status e observações | Política definida, mas ainda não implementada | Manter ambas online; implementar observações como acréscimos independentes com UUID próprio |
| Codespaces no celular retorna 401 | Persistente; o fluxo QR chegou a ser validado, mas o problema não foi resolvido | Não abrir as portas publicamente; tratar autenticação/relay separadamente |
| Endpoint `/api/contracts` falha com `ERR_CONNECTION_REFUSED` / `Failed to fetch` | Não investigado; referido em `App.jsx` e `api.js` | Diagnosticar separadamente, sem misturar com a fila offline |
| URL do QR | Codifica endereço temporário do Codespace | Não imprimir etiquetas definitivas ainda |
| Sincronização offline | Implementada, testada manualmente e publicada em `9a929f3` | Nenhuma validação pendente desta etapa |
| Atualização do diagrama principal | Pendente de commit | Concluir e publicar a atualização do diagrama |
| Dados IA | Gemini Free configurado | Não enviar dados pessoais/de pacientes |
| Autenticação da API | Não implementada no estado registrado | Bloqueador para uso real, conforme risco e contexto operacional |
| Backup/recuperação | Teste não confirmado | Realizar e documentar teste de restauração antes de uso real |

Warnings Maven previamente observados (processamento de anotações, `byte-buddy-agent`, compartilhamento de classes) foram considerados não bloqueantes quando os testes terminavam em `BUILD SUCCESS`; reavaliar apenas se alterarem o resultado.

---

## 9. Protocolo de encerramento e atualização deste arquivo

Quando a sessão do dia terminar, Everton enviará exatamente a frase **“Encerramos por hoje”**. Essa frase é o sinal para consolidar o trabalho feito **naquela sessão** neste documento.

Ao receber a frase, a atualização deve:

1. registrar a data, entregas e arquivos alterados;
2. anotar comandos/testes executados e seus resultados — sem declarar sucesso sem saída que o confirme;
3. atualizar o estado das tarefas e o próximo passo exato para retomada;
4. registrar decisões, limitações ou riscos novos, sem copiar segredos;
5. atualizar os diagramas/tabelas somente se o fluxo ou o estado mudou;
6. preservar o histórico anterior e acrescentar uma entrada breve no registro de sessões abaixo;
7. entregar o documento atualizado e indicar claramente o que mudou.

> A frase serve como gatilho **quando for enviada na conversa**; não significa que o sistema monitora automaticamente o horário ou atualiza o arquivo sem receber a mensagem.

### Registro de sessões

| Data | Resumo | Validação/resultado | Próximo ponto de retomada |
|---|---|---|---|
| 29/12/2026 | Continuação offline: backend com idempotência; frontend com cache, IndexedDB, restauração e renderização de rascunhos em revisão conversacional. | Backend: 15 testes passaram. Frontend build passou antes das alterações finais de drafts; build final pendente. Sem commit registrado. | Conferir `git status`, validar build/testes e implementar fila de sincronização. |
| 31/12/2026 | Atualizado este guia e implementada em `EquipmentOrders.jsx` a sincronização automática de rascunhos, com tentativas ao abrir o app e ao reconectar; o mesmo UUID é reutilizado e o rascunho é removido após resposta bem-sucedida. Implementação publicada em `9a929f3`. A política de conflitos foi aprovada: mudanças de status continuam somente online. | `git diff --check` passou; 15 testes Maven passaram; build do frontend passou; teste manual offline/reconexão funcionou. | Implementar a política aprovada: manter mudanças de status online e sincronizar observações como acréscimos independentes; concluir e publicar a atualização do diagrama principal. Manter `Daileon-Observacoes-Independentes.patch` fora do commit. |

---

## 10. Contexto de continuidade

- Repositório público: https://github.com/SerafimEverton/Daileon-Copiloto
- Branch registrada: `main`.
- Banco Neon de desenvolvimento: branch `daileon-dev`, banco `neondb`, role `neondb_owner`. Não inserir aqui senhas nem strings de conexão.
- A coluna nova `client_request_id` deve ser conferida em desenvolvimento; não assumir que já existe apenas porque a entidade Java foi alterada.
- Um patch não rastreado chamado `Daileon-Observacoes-Independentes.patch` foi mencionado no histórico: **não incluí-lo no commit da atualização do diagrama sem inspeção e autorização explícita**.
- QR já publicado: a ficha mostra equipamento, OS relacionadas e botão “Abrir OS #N”; o QR não abre diretamente uma OS específica.
- O estado do projeto pode ter avançado depois de 31/12/2026. Sempre começar a retomada conferindo o repositório e comparar com este guia.

---

**Última revisão deste guia:** 31/12/2026.
**Fonte desta revisão:** estado local do Git e validações relatadas para 31/12/2026; o banco não foi inspecionado nesta atualização.
