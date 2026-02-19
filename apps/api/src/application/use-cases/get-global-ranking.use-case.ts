import { Injectable, Inject } from '@nestjs/common';
import type { MatchRepository } from '../../domain/repositories/match.repository';
import { INJECTION_TOKENS } from '../../infrastructure/di/injection-tokens';

export interface GlobalPlayerStats {
    playerName: string;
    totalKills: number;
    totalDeaths: number;
    matchesPlayed: number;
}

export interface GetGlobalRankingOutput {
    ranking: (GlobalPlayerStats & { position: number })[];
}

@Injectable()
export class GetGlobalRankingUseCase {
    constructor(
        @Inject(INJECTION_TOKENS.MATCH_REPOSITORY)
        private readonly matchRepository: MatchRepository,
    ) {}

    async execute(): Promise<GetGlobalRankingOutput> {
        const matches = await this.matchRepository.findAll();

        const statsMap = new Map<string, GlobalPlayerStats>();

        for (const match of matches) {
            const playerStats = match.getPlayerStats();

            for (const stat of playerStats) {
                const existing = statsMap.get(stat.playerName);

                if (existing) {
                    existing.totalKills += stat.kills;
                    existing.totalDeaths += stat.deaths;
                    existing.matchesPlayed += 1;
                } else {
                    statsMap.set(stat.playerName, {
                        playerName: stat.playerName,
                        totalKills: stat.kills,
                        totalDeaths: stat.deaths,
                        matchesPlayed: 1,
                    });
                }
            }
        }

        const sorted = Array.from(statsMap.values())
            .sort((a, b) => b.totalKills - a.totalKills || a.totalDeaths - b.totalDeaths);

        const ranking = sorted.map((stat, index) => ({
            ...stat,
            position: index + 1,
        }));

        return { ranking };
    }
}
