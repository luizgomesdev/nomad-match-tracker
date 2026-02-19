import { MatchNotFoundError } from '../../domain/errors/match-not-found.error';
import { MatchRepository } from '../../domain/repositories/match.repository';
import { PlayerMatchStats } from '../../domain/entities/match';

interface GetMatchDetailsInput {
    matchId: string;
}

interface KillEventOutput {
    timestamp: Date;
    killer: string;
    victim: string;
    weapon: string;
    isWorldKill: boolean;
}

interface GetMatchDetailsOutput {
    externalId: string;
    startedAt: Date;
    endedAt: Date | null;
    ranking: PlayerMatchStats[];
    killEvents: KillEventOutput[];
}

export class GetMatchDetailsUseCase {
    constructor(private readonly matchRepository: MatchRepository) {}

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
        };
    }
}
