import { Injectable, Inject } from '@nestjs/common';
import { MatchNotFoundError } from '../../domain/errors/match-not-found.error';
import type { MatchRepository } from '../../domain/repositories/match.repository';
import { PlayerMatchStats, Award } from '../../domain/entities/match';
import { INJECTION_TOKENS } from '../../infrastructure/di/injection-tokens';

export interface GetMatchDetailsInput {
    matchId: string;
}

export interface KillEventOutput {
    timestamp: Date;
    killer: string;
    victim: string;
    weapon: string;
    isWorldKill: boolean;
}

export interface GetMatchDetailsOutput {
    externalId: string;
    startedAt: Date;
    endedAt: Date | null;
    ranking: PlayerMatchStats[];
    killEvents: KillEventOutput[];
    awards: Award[];
}

@Injectable()
export class GetMatchDetailsUseCase {
    constructor(
        @Inject(INJECTION_TOKENS.MATCH_REPOSITORY)
        private readonly matchRepository: MatchRepository,
    ) {}

    async execute(input: GetMatchDetailsInput): Promise<GetMatchDetailsOutput> {
        const match = await this.matchRepository.findById(input.matchId);

        if (!match) {
            throw new MatchNotFoundError(input.matchId);
        }

        return {
            externalId: match.externalId,
            startedAt: match.startedAt,
            endedAt: match.endedAt,
            ranking: match.getPlayerStats(),
            killEvents: match.getKillEvents().map((event) => ({
                timestamp: event.timestamp,
                killer: event.killer,
                victim: event.victim,
                weapon: event.weapon,
                isWorldKill: event.isWorldKill,
            })),
            awards: match.getAwards(),
        };
    }
}
