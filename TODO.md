# Nomad — Plano de construção

Sistema que parseia logs de partidas FPS, salva no PostgreSQL e expõe API REST pra rankings e estatísticas.

Fui de Clean Architecture de dentro pra fora: domain → application → infrastructure → presentation. Core desacoplado de framework e banco.

## Setup do projeto

Montar o ambiente antes de qualquer regra de negócio. Comecei com monorepo, depois simplifiquei.

- [x] Inicializar projeto com pnpm
- [x] Scaffold do NestJS
- [x] Docker Compose com PostgreSQL 16
- [x] Prisma com schema (matches + kill_events)
- [x] Configurar DATABASE_URL local (user svc_nomad)

## Domain (TDD, TypeScript puro)

Domínio não importa nada externo — zero NestJS, zero Prisma. TDD: teste primeiro, código depois. Match é o aggregate root, tem os KillEvents e calcula tudo em memória.

- [x] LogLineParser — parser regex linha por linha do log
- [x] KillEvent — entidade imutável (killer, victim, weapon, timestamp)
- [x] Match (aggregate root) — agrega kill events, computa rankings
- [x] LogParser — orquestra o LogLineParser, monta instâncias de Match
- [x] Testes unitários pra cada classe do domain
- [x] Erros de domínio (MatchNotFoundError, DuplicateMatchError)

## Application (Use Cases)

Cada use case faz uma coisa só. Depende só do domain.

- [x] ParseLogFile — recebe texto raw, delega pro LogParser, persiste via repository
- [x] ListMatches — lista partidas
- [x] GetMatchDetails — partida com kill events e awards
- [x] GetMatchRanking — ranking de jogadores da partida
- [x] GetGlobalRanking — stats agregados de todas as partidas
- [x] Testes unitários com repository mockado

## Infrastructure (Prisma + DI)

Implementação concreta do repository do domain. Mappers pra converter entre Prisma e entidades. Acesso direto via PrismaService, sem camada extra — YAGNI.

- [x] PrismaService com @prisma/adapter-pg
- [x] PrismaMatchRepository implementando MatchRepository
- [x] Mappers de Match e KillEvent (Prisma <-> domain)
- [x] Injection tokens pra inversão de dependência
- [x] Simplificar DI com @Injectable (tirei factory providers manuais)

## Presentation (Controllers + Filters)

Controller recebe request, delega pro use case, retorna response padronizado. Exception filter mapeia erros do domain pra HTTP status.

- [x] LogUploadController — POST /api/logs/upload (multipart file)
- [x] MatchController — GET /api/matches, /:id, /:id/ranking, /ranking/global
- [x] DomainExceptionFilter — erros do domain pra 400/404/409
- [x] Wiring dos modules (LogUploadModule, MatchModule, AppModule)

## Testes E2E

Unitário valida lógica isolada, E2E garante que o stack inteiro funciona junto. Testcontainers sobe PostgreSQL real por run — sem mock de banco.

- [x] Setup Testcontainers com PostgreSQL efêmero
- [x] Fixtures de teste (logs com dados conhecidos)
- [x] Testar todos os endpoints: upload, list, details, ranking, global
- [x] Testar casos de erro: 404 match inexistente, 400 file faltando

## Bonus

Core pronto. Features extras que mostram modelagem mais elaborada. Tudo no domain, sem queries extras.

- [x] Kill streak — maior sequência de kills sem morrer
- [x] Arma preferida — arma mais usada por jogador na partida
- [x] Awards — "Undefeated" (venceu sem morrer), "Frenzy" (5+ kills em 60s)
- [x] Ranking global — stats agregados entre todas as partidas
- [ ] Times + Friendly Fire — classificação em times, kill em teammate = -1 frag
      **Não implementado:** o formato do log não traz info de time. Teria que definir
      como informar times (nova linha no log? endpoint separado?), mexer no domain
      inteiro e mudar schema do banco. Não é mais uma feature — muda a estrutura.
      Priorizei os bonus que funcionam com o formato de log atual.

## Polish

- [x] Simplificar de monorepo pra projeto flat (sem frontend, não precisa de monorepo)
- [x] Script gerador de logs pra dados de demo
- [x] Swagger/OpenAPI em /api/docs
- [x] Helmet (headers de segurança HTTP)
- [x] CORS

## Melhorias (evolução e escalabilidade)

Pensando no que faria se fosse pra produção com volume real.

- [ ] Processamento assíncrono — hoje o upload parseia e persiste tudo no mesmo request.
      Log grande trava. Retornar 202, jogar numa fila (BullMQ + Redis), processar em background.
- [ ] Streaming do parse — parser carrega o arquivo inteiro em memória. Daria pra
      processar linha por linha com streams.
- [ ] Cache de rankings — partida finalizada não muda. Cachear no Redis, invalidar
      só quando importar partida nova.
- [ ] Batch insert — kill events inseridos um por um. createMany do Prisma resolve.
- [x] Paginação no GET /api/matches (page + limit)
- [ ] Health check (GET /api/health) — status do app + conexão com o banco

## Frontend

Interface pro avaliador explorar os dados.

- [ ] Setup React 19 + Vite + Tailwind v4 + shadcn/ui
- [ ] Listagem de partidas
- [ ] Detalhes da partida (kill events + awards)
- [ ] Ranking por partida
- [ ] Ranking global
- [ ] Upload de log com drag-and-drop
