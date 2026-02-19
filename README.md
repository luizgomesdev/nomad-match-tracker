# Nomad FPS Match Log Parser

API REST que processa logs de partidas de FPS, persiste os dados no PostgreSQL e expoe endpoints para consulta de rankings e estatisticas.

---

## Stack

| Camada | Tecnologia |
|--------|------------|
| Runtime | Node.js >= 24 |
| Framework | NestJS 11 |
| ORM | Prisma 7 (com `@prisma/adapter-pg`) |
| Banco de dados | PostgreSQL 16 |
| Testes E2E | Testcontainers + Supertest |
| Testes unitarios | Jest |

---

## Arquitetura

O projeto segue **Clean Architecture** com separacao estrita entre camadas:

```
src/
├── domain/            # TypeScript puro zero dependencias externas
│   ├── entities/      # Match (aggregate root), KillEvent
│   ├── services/      # LogParser, LogLineParser
│   ├── repositories/  # Interfaces (ports)
│   └── errors/        # Erros de dominio
│
├── application/       # Depende apenas do domain
│   └── use-cases/     # ParseLogFile, ListMatches, GetMatchDetails,
│                      # GetMatchRanking, GetGlobalRanking
│
├── infrastructure/    # Implementacoes concretas
│   ├── persistence/   # PrismaService, PrismaMatchRepository, Mappers
│   └── di/            # Injection tokens
│
└── presentation/      # NestJS controllers + modules
    ├── log-upload/    # Upload de arquivos de log
    ├── match/         # Consulta de partidas e rankings
    └── filters/       # Global Exception Filter
```

**Regra de dependencia:** as setas apontam sempre para dentro.

```
presentation → application → domain ← infrastructure
```

- `domain/` nao importa nada externo (sem NestJS, sem Prisma)
- `application/` importa apenas do `domain/`
- `infrastructure/` implementa as interfaces definidas no `domain/`
- `presentation/` orquestra `application/` e `infrastructure/`

---

## Pre-requisitos

- **Node.js** >= 24
- **pnpm** >= 10
- **Docker** e **Docker Compose** (para o banco de dados local)

---

## Setup rapido (Docker Compose)

A forma mais simples de rodar o projeto — nao requer Node.js, pnpm ou qualquer instalacao local alem do Docker:

```bash
docker compose up --build
```

O Compose sobe o PostgreSQL, roda as migrations automaticamente e inicia a API em `http://localhost:3000`.

---

## Setup para desenvolvimento local

```bash
# 1. Clonar o repositorio e instalar dependencias
pnpm install

# 2. Subir apenas o PostgreSQL via Docker Compose
docker compose up -d postgres

# 3. Copiar o arquivo de variaveis de ambiente
cp .env.example .env

# 4. Rodar as migrations do Prisma
pnpm exec prisma migrate deploy

# 5. Iniciar o servidor em modo desenvolvimento
pnpm start:dev
```

O servidor sobe em `http://localhost:3000`.

---

## Endpoints da API

| Metodo | Rota | Descricao | Sucesso |
|--------|------|-----------|---------|
| POST | `/api/logs/upload` | Upload de arquivo de log (multipart, campo `file`, max 10MB) | 201 |
| GET | `/api/matches` | Lista partidas com paginacao (`?page=1&limit=10`) | 200 |
| GET | `/api/matches/:id` | Detalhes de uma partida (ranking, kill events, awards) | 200 |
| GET | `/api/matches/:id/ranking` | Ranking de uma partida especifica | 200 |
| GET | `/api/matches/ranking/global` | Ranking global agregado de todas as partidas | 200 |

### Formato padrao de resposta

**Sucesso:**

```json
{
    "statusCode": 200,
    "data": { ... }
}
```

**Erro:**

```json
{
    "statusCode": 404,
    "error": "MatchNotFoundError",
    "message": "Match with id '123' was not found"
}
```

---

## Exemplos de uso

### Upload de log

```bash
curl -X POST http://localhost:3000/api/logs/upload \
  -F "file=@caminho/para/arquivo.txt"
```

```json
{
    "statusCode": 201,
    "data": {
        "matchCount": 3,
        "matches": [
            { "externalId": "11348965" },
            { "externalId": "11348966" },
            { "externalId": "11348967" }
        ]
    },
    "message": "3 match(es) parsed and saved successfully"
}
```

### Listar partidas (com paginacao)

```bash
curl http://localhost:3000/api/matches?page=1&limit=2
```

```json
{
    "statusCode": 200,
    "data": [
        {
            "id": "uuid",
            "externalId": "11348965",
            "startedAt": "2024-01-01T12:00:00.000Z",
            "endedAt": "2024-01-01T12:30:00.000Z",
            "playerCount": 5
        }
    ],
    "meta": {
        "total": 3,
        "page": 1,
        "limit": 2,
        "totalPages": 2
    }
}
```

### Detalhes de uma partida

```bash
curl http://localhost:3000/api/matches/:id
```

```json
{
    "statusCode": 200,
    "data": {
        "externalId": "11348965",
        "startedAt": "2024-01-01T12:00:00.000Z",
        "endedAt": "2024-01-01T12:30:00.000Z",
        "ranking": [
            {
                "position": 1,
                "playerName": "Nick",
                "kills": 15,
                "deaths": 3,
                "preferredWeapon": "M16",
                "killStreak": 5
            }
        ],
        "killEvents": [
            {
                "timestamp": "2024-01-01T12:01:00.000Z",
                "killer": "Nick",
                "victim": "Other",
                "weapon": "M16",
                "isWorldKill": false
            }
        ],
        "awards": [
            { "name": "Frenzy", "playerName": "Nick" }
        ]
    }
}
```

### Ranking de uma partida

```bash
curl http://localhost:3000/api/matches/:id/ranking
```

```json
{
    "statusCode": 200,
    "data": {
        "matchId": "uuid",
        "externalId": "11348965",
        "ranking": [
            {
                "position": 1,
                "playerName": "Nick",
                "kills": 15,
                "deaths": 3,
                "preferredWeapon": "M16",
                "killStreak": 5
            }
        ]
    }
}
```

### Ranking global

```bash
curl http://localhost:3000/api/matches/ranking/global
```

```json
{
    "statusCode": 200,
    "data": {
        "ranking": [
            {
                "position": 1,
                "playerName": "Nick",
                "totalKills": 45,
                "totalDeaths": 10,
                "matchesPlayed": 3
            }
        ]
    }
}
```

---

## Testes

### Testes unitarios

Cobrem toda a camada de dominio (entidades, servicos de parsing) e todos os use cases da camada de aplicacao.

```bash
pnpm test
```

### Testes E2E

Utilizam **Testcontainers** para subir um container PostgreSQL real automaticamente. Nao e necessario ter o banco local rodando para executar os testes E2E apenas o Docker precisa estar disponivel.

```bash
pnpm test:e2e
```

Os testes E2E cobrem o fluxo completo: upload de log, listagem de partidas, detalhes, ranking por partida e ranking global, incluindo cenarios de erro (400, 404).

### Coverage

```bash
pnpm test:cov
```

---

## Decisoes tecnicas

**Por que Clean Architecture?**
Isola a logica de negocio de frameworks e bibliotecas. O dominio (parsing de logs, calculo de rankings, awards) e TypeScript puro testavel sem mocks de infraestrutura e substituivel sem reescrever regras de negocio.

**Por que o dominio e TypeScript puro (sem decorators NestJS)?**
A camada de dominio nao conhece NestJS, Prisma ou qualquer dependencia externa. Isso garante que as regras de negocio sao portaveis e que os testes unitarios rodam sem setup de framework.

**Por que Testcontainers nos testes E2E?**
Testes E2E rodam contra um PostgreSQL real em container efemero. Sem mocks de banco, sem banco compartilhado entre desenvolvedores, sem estado residual entre execucoes. O Docker e o unico pre-requisito.

**Por que ranking global calculado em runtime?**
Com o volume de dados esperado (partidas de FPS), agregar rankings sob demanda a partir dos dados existentes e suficiente e evita complexidade de manter uma tabela de ranking sincronizada. Se o volume crescer, a otimizacao pode ser feita sem alterar a interface publica.

**Por que Prisma com driver adapter (`@prisma/adapter-pg`)?**
O driver adapter do Prisma 7 permite controle direto sobre o pool de conexoes via `pg`, evitando a engine binaria do Prisma. Resultado: menor footprint e mais controle sobre a camada de conexao.

---

## Requisitos implementados

### Obrigatorios

- [x] Parser de log de partidas FPS
- [x] Persistencia no PostgreSQL
- [x] API REST para consulta de partidas e rankings
- [x] Ranking por partida (kills, deaths)
- [x] Testes unitarios
- [x] Testes E2E

### Bonus

- [x] Ranking global agregado de todas as partidas
- [x] Kill streak (maior sequencia de kills sem morrer)
- [x] Arma preferida por jogador
- [x] Awards: **Frenzy** (5+ kills em 60 segundos) e **Undefeated** (vencedor com 0 mortes)

---

## Roadmap

O plano completo de construcao, decisoes tomadas e melhorias futuras esta documentado no [`.todo.md`](.todo.md).
