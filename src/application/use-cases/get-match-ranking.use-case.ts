import { Injectable, Inject } from '@nestjs/common';
import { MatchNotFoundError } from '../../domain/errors/match-not-found.error';
import type { MatchRepository } from '../../domain/repositories/match.repository';
import { PlayerMatchStats } from '../../domain/entities/match';
import { INJECTION_TOKENS } from '../../infrastructure/di/injection-tokens';

export interface GetMatchRankingInput {
    matchId: string;
}

export interface GetMatchRankingOutput {
    matchId: string;
    externalId: string;
    ranking: (PlayerMatchStats & { position: number })[];
}

@Injectable()
export class GetMatchRankingUseCase {
    constructor(
        @Inject(INJECTION_TOKENS.MATCH_REPOSITORY)
        private readonly matchRepository: MatchRepository,
    ) {}

    async execute(input: GetMatchRankingInput): Promise<GetMatchRankingOutput> {
        const match = await this.matchRepository.findById(input.matchId);

        if (!match) {
            throw new MatchNotFoundError(input.matchId);
        }

        const stats = match.getPlayerStats();
        const ranking = stats.map((stat, index) => ({
            ...stat,
            position: index + 1,
        }));

        return {
            matchId: input.matchId,
            externalId: match.externalId,
            ranking,
        };
    }
}
