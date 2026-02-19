import { Injectable, Inject } from '@nestjs/common';
import type { MatchRepository } from '../../domain/repositories/match.repository';
import { INJECTION_TOKENS } from '../../domain/di/injection-tokens';

export interface MatchSummary {
    id: string;
    externalId: string;
    startedAt: Date;
    endedAt: Date | null;
    playerCount: number;
}

export interface ListMatchesInput {
    page?: number;
    limit?: number;
}

export interface ListMatchesOutput {
    matches: MatchSummary[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

@Injectable()
export class ListMatchesUseCase {
    constructor(
        @Inject(INJECTION_TOKENS.MATCH_REPOSITORY)
        private readonly matchRepository: MatchRepository,
    ) {}

    async execute(input?: ListMatchesInput): Promise<ListMatchesOutput> {
        const page = input?.page ?? 1;
        const limit = input?.limit ?? 10;
        const skip = (page - 1) * limit;

        const { matches, total } = await this.matchRepository.findAll({ skip, take: limit });

        const summaries: MatchSummary[] = matches.map((match) => ({
            id: match.id!,
            externalId: match.externalId,
            startedAt: match.startedAt,
            endedAt: match.endedAt,
            playerCount: match.getPlayerNames().length,
        }));

        return {
            matches: summaries,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
}
