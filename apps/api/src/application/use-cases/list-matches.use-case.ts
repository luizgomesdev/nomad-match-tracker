import { MatchRepository } from '../../domain/repositories/match.repository';

interface MatchSummary {
    externalId: string;
    startedAt: Date;
    endedAt: Date | null;
    playerCount: number;
}

interface ListMatchesOutput {
    matches: MatchSummary[];
    total: number;
}

export class ListMatchesUseCase {
    constructor(private readonly matchRepository: MatchRepository) {}

    async execute(): Promise<ListMatchesOutput> {
        const matches = await this.matchRepository.findAll();

        const summaries: MatchSummary[] = matches.map((match) => ({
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
