import { MatchNotFoundError } from '../../domain/errors/match-not-found.error';
import { MatchRepository } from '../../domain/repositories/match.repository';
import { PlayerMatchStats } from '../../domain/entities/match';

interface GetMatchRankingInput {
    matchId: string;
}

interface GetMatchRankingOutput {
    matchId: string;
    externalId: string;
    ranking: (PlayerMatchStats & { position: number })[];
}

export class GetMatchRankingUseCase {
    constructor(private readonly matchRepository: MatchRepository) {}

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
