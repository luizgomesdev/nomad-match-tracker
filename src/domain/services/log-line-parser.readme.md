# LogLineParser

Recebe UMA linha do log e devolve um objeto dizendo o que aquela linha significa.

## Como funciona

Toda linha do log tem o formato:

```
TIMESTAMP - CONTEÚDO
```

O parser separa pelo ` - ` e analisa o conteúdo.

## Tipos de linha

### MATCH_START

```
"23/04/2019 15:34:22 - New match 11348965 has started"
```

Começa com `New match`, termina com `has started`. O ID da partida é a 3ª palavra.

### WORLD_KILL

```
"23/04/2019 15:36:33 - <WORLD> killed Nick by DROWN"
```

Começa com `<WORLD> killed`. Separa por ` by ` para pegar vítima e causa.

**Importante:** é verificado ANTES de player kill porque ambos contêm "killed".

### PLAYER_KILL

```
"23/04/2019 15:36:04 - Roman killed Nick using M16"
```

Contém ` killed ` e ` using `. Separa para pegar killer, victim e weapon.

### MATCH_END

```
"23/04/2019 15:39:22 - Match 11348965 has ended"
```

Começa com `Match`, termina com `has ended`. O ID é a 2ª palavra.

### UNKNOWN

Qualquer linha que não bate com nenhum padrão acima.

## Timestamp

`"23/04/2019 15:34:22"` vira um objeto `Date`.

Detalhe do JavaScript: meses são 0-indexed. Janeiro = 0, Abril = 3. Por isso faz `month - 1`.

## Ordem de verificação importa

```
1. Linha inválida? → UNKNOWN
2. New match? → MATCH_START
3. <WORLD> killed? → WORLD_KILL   ← antes de player kill!
4. killed + using? → PLAYER_KILL
5. Match ended? → MATCH_END
6. Nada bateu → UNKNOWN
```
