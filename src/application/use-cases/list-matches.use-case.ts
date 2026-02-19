import { Injectable, Inject } from '@nestjs/common';
import type { MatchRepository } from '../../domain/repositories/match.repository';
import { INJECTION_TOKENS } from '../../infrastructure/di/injection-tokens';

export interface MatchSummary {
    id: string;
    externalId: string;
    startedAt: Date;
    endedAt: Date | null;
    playerCount: number;
}

export interface ListMatchesOutput {
    matches: MatchSummary[];
    total: number;
}

@Injectable()
export class ListMatchesUseCase {
    constructor(
        @Inject(INJECTION_TOKENS.MATCH_REPOSITORY)
        private readonly matchRepository: MatchRepository,
    ) {}

    async execute(): Promise<ListMatchesOutput> {
        const matches = await this.matchRepository.findAll();

        const summaries: MatchSummary[] = matches.map((match) => ({
            id: match.id!,
            externalId: match.externalId,
            startedAt: match.startedAt,
            endedAt: match.endedAt,
            playerCount: match.getPlayerNames().length,
        }));

        return {
            matches: summaries,
            total: summaries.length,
        };
    }
}
