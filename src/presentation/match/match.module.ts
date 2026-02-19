import { Module } from '@nestjs/common';
import { MatchController } from './match.controller';
import { INJECTION_TOKENS } from '../../infrastructure/di/injection-tokens';
import { PrismaMatchRepository } from '../../infrastructure/persistence/prisma/repositories/prisma-match.repository';
import { ListMatchesUseCase } from '../../application/use-cases/list-matches.use-case';
import { GetMatchDetailsUseCase } from '../../application/use-cases/get-match-details.use-case';
import { GetMatchRankingUseCase } from '../../application/use-cases/get-match-ranking.use-case';
import { GetGlobalRankingUseCase } from '../../application/use-cases/get-global-ranking.use-case';

@Module({
    controllers: [MatchController],
    providers: [
        { provide: INJECTION_TOKENS.MATCH_REPOSITORY, useClass: PrismaMatchRepository },
        ListMatchesUseCase,
        GetMatchDetailsUseCase,
        GetMatchRankingUseCase,
        GetGlobalRankingUseCase,
    ],
})
export class MatchModule {}
