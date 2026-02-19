# Teste Técnico Nomad — FPS Match Log Parser

**Candidato:** Luiz Gomes
**Prazo:** 48 horas

---

## 1. Problema

Criar um sistema que processa logs de um jogo de tiro em primeira pessoa (FPS), persiste os dados e expõe endpoints para consultar rankings, estatísticas e dados das partidas.

### 1.1 Formato do Log

```
DD/MM/YYYY HH:mm:ss - New match <ID> has started
DD/MM/YYYY HH:mm:ss - <Player> killed <Player> using <Weapon>
DD/MM/YYYY HH:mm:ss - <WORLD> killed <Player> by <Cause>
DD/MM/YYYY HH:mm:ss - Match <ID> has ended
```

### 1.2 Exemplo de Input

```
23/04/2019 15:34:22 - New match 11348965 has started
23/04/2019 15:36:04 - Roman killed Nick using M16
23/04/2019 15:36:33 - <WORLD> killed Nick by DROWN
23/04/2019 15:39:22 - Match 11348965 has ended

23/04/2021 16:14:22 - New match 11348966 has started
23/04/2021 16:26:04 - Roman killed Marcus using M16
23/04/2021 16:36:33 - <WORLD> killed Marcus by DROWN
23/04/2021 16:49:22 - Match 11348966 has ended

24/04/2020 16:14:22 - New match 11348961 has started
24/04/2020 16:26:12 - Roman killed Marcus using M16
24/04/2020 16:35:56 - Marcus killed Jhon using AK47
24/04/2020 17:12:34 - Roman killed Bryian using M16
24/04/2020 18:26:14 - Bryan killed Marcus using AK47
24/04/2020 19:36:33 - <WORLD> killed Marcus by DROWN
24/04/2020 20:19:22 - Match 11348961 has ended
```

---

## 2. Requisitos Obrigatórios

| # | Requisito | Detalhes |
|---|-----------|----------|
| R1 | **Ranking por partida** | Quantidade de frags e mortes de cada jogador |
| R2 | **Múltiplas partidas** | Aceitar logs com múltiplas rodadas em um único arquivo |
| R3 | **Kills do WORLD** | Não contam como frag (contam apenas como morte do jogador atingido) |
| R4 | **Limite de jogadores** | Até 20 jogadores por partida |

---

## 3. Requisitos Bônus

| # | Bônus | Descrição |
|---|-------|-----------|
| B1 | **Arma preferida do vencedor** | Identificar a arma mais utilizada pelo jogador que ficou em 1º lugar |
| B2 | **Maior streak** | Maior sequência de kills consecutivas de um jogador sem morrer, dentro da partida |
| B3 | **Award: Invicto** | Jogador que venceu a partida sem morrer nenhuma vez |
| B4 | **Award: Frenzy (5 kills em 1 min)** | Jogador que matou 5 vezes em um intervalo de 1 minuto |
| B5 | **Ranking Global** | Ranking consolidado computando dados de todas as partidas |
| B6 | **Times + Friendly Fire** | Classificação em times; kill em teammate = -1 frag para o atirador |

---

## 4. Requisitos Técnicos

### 4.1 Stack Obrigatória

| Camada | Tecnologia |
|--------|------------|
| Runtime | Node.js |
| Framework | NestJS |
| Banco de dados | A definir (PostgreSQL + Prisma) |

### 4.2 Funcionalidades Esperadas

- **Upload** do arquivo de log (endpoint)
- **Persistência** dos dados das partidas no banco
- **Endpoints/Views** para exibir:
  - Ranking por partida
  - Estatísticas dos jogadores
  - Dados das partidas

### 4.3 Qualidade de Código

- Orientação a objetos
- Princípios SOLID
- Padrões: UseCases, Services, Interactors
- Solução criativa

### 4.4 Testes

- Testes unitários obrigatórios
- Abordagem TDD (preferencialmente)

### 4.5 Git

- Commits atômicos e progressivos
- README.md com observações sobre o projeto

---

## 5. Critérios de Avaliação (implícitos)

1. **Arquitetura** — separação de responsabilidades, padrões de design
2. **Qualidade do código** — OOP, SOLID, Clean Code, legibilidade
3. **Testes** — cobertura, abordagem TDD, testes significativos
4. **Git** — histórico limpo, commits progressivos e descritivos
5. **Criatividade** — abordagem diferenciada, extras implementados
6. **Documentação** — README claro e útil

---

## 6. Glossário

| Termo | Definição |
|-------|-----------|
| **Frag** | Quando um jogador mata outro jogador (player kill) |
| **WORLD** | Entidade do jogo que causa mortes ambientais (não é um jogador) |
| **Streak** | Sequência de kills consecutivas sem morrer |
| **Friendly Fire** | Matar um jogador do próprio time |
| **Award** | Conquista especial atribuída a jogadores por feitos específicos |
