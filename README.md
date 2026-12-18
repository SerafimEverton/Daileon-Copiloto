# Daileon Copiloto

Aplicação mobile-first para organizar equipamentos e Ordens de Serviço (OS), com histórico de alterações e registros de manutenção externa.

## Funcionalidades atuais

- Cadastro e consulta de equipamentos.
- Criação e consulta de Ordens de Serviço.
- Atualização de status e observações.
- Histórico de eventos de cada OS.
- Registro de manutenção externa e peças utilizadas.

## Tecnologias

- Java 21 e Spring Boot.
- Spring Data JPA.
- React e Vite.
- PostgreSQL, com suporte opcional a MySQL.
- GitHub Codespaces e Docker Compose para desenvolvimento.

## Arquitetura

```mermaid
flowchart LR
    Usuario["Pessoa usuária"] --> Frontend["React + Vite"]
    Frontend -->|"API REST"| Backend["Spring Boot"]
    Backend --> Equipamentos["Equipamentos"]
    Backend --> Ordens["Ordens de Serviço"]
    Ordens --> Historico["Status, observações<br/>e eventos"]
    Ordens --> Manutencao["Manutenção externa"]
    Backend --> Banco[("PostgreSQL ou MySQL")]

    subgraph Planejado["Planejado — não disponível"]
        IA["Assistente de IA"]
        Fontes["Fontes identificáveis"]
        Obsidian["Integração com Obsidian"]
    end
```

## Executar localmente

### Pré-requisitos

- Java 21.
- Node.js e npm.
- PostgreSQL ou MySQL.

### Backend

Na raiz do repositório:

```bash
cd daileon-backend
./mvnw spring-boot:run
```

No Prompt de Comando do Windows:

```bat
cd daileon-backend
mvnw.cmd spring-boot:run
```

No PowerShell:

```powershell
cd daileon-backend
.\mvnw.cmd spring-boot:run
```

O backend usa a porta `8080`. Fora do Dev Container, a configuração padrão tenta conectar ao MySQL em `localhost:3306` com usuário `root` e senha vazia.

No Codespaces/Dev Container, o Compose configura por padrão o MySQL no serviço `mysql`, com o banco `daileon_db`, como `jdbc:mysql://mysql:3306/daileon_db`; `localhost:3306` nesse ambiente não identifica esse serviço. Configurações de PostgreSQL ou outro banco devem ser fornecidas pelas variáveis:

```text
SPRING_DATASOURCE_URL=
SPRING_DATASOURCE_USERNAME=
SPRING_DATASOURCE_PASSWORD=
```

Configure essas variáveis no terminal ou na IDE antes de iniciar o Maven. No Codespaces, também podem ser configuradas como Secrets e aplicadas ao reconstruir o Dev Container.

No fluxo do Docker Compose/Dev Container, você pode copiar `.env.example` para `.env` e preencher os valores. O `.env` é carregado pelo Compose e pelo `env_file` deste projeto; ele não é carregado automaticamente apenas por `./mvnw spring-boot:run` fora desse fluxo.

### Frontend

Em outro terminal, na raiz do repositório:

```bash
npm --prefix daileon-frontend install
npm --prefix daileon-frontend run dev -- --host 0.0.0.0
```

O frontend usa a porta `5173` e encaminha as chamadas para a API na porta `8080`.

No Codespaces, abra ou encaminhe a porta `5173` no navegador. Mantenha a porta `8080` privada e use o encaminhamento entre os processos do ambiente; não exponha a API desnecessariamente.

### Testes e build

```bash
git diff --check
(cd daileon-backend && ./mvnw test)
npm --prefix daileon-frontend run build
```

## Segurança

Atualmente, a API não possui autenticação ou autorização por usuário. Não use o projeto em produção nem exponha dados sensíveis.

Não publique senhas, tokens ou arquivos `.env`. Antes do uso operacional, devem ser implementados autenticação, autorização, auditoria e políticas de backup.

## Evolução planejada

- Autenticação e autorização por usuário.
- Agenda, alertas e notificações.
- Assistente de IA baseado em fontes identificáveis.
- Integração com notas Markdown.
- Busca semântica, PWA, QR Code e ações assistidas por IA.
- Confirmação humana e auditoria para ações que alterem dados.
