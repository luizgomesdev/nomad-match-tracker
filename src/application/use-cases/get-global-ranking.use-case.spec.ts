import { GetGlobalRankingUseCase } from './get-global-ranking.use-case';
import { MatchRepository } from '../../domain/repositories/match.repository';
import { Match } from '../../domain/entities/match';
import { KillEvent } from '../../domain/entities/kill-event';

describe('GetGlobalRankingUseCase', () => {
    let useCase: GetGlobalRankingUseCase;
    let mockRepository: jest.Mocked<MatchRepository>;

    beforeEach(() => {
        mockRepository = {
            save: jest.fn(),
            saveMany: jest.fn(),
            findById: jest.fn(),
            findByExternalId: jest.fn(),
            findAll: jest.fn(),
        };

        useCase = new GetGlobalRankingUseCase(mockRepository);
    });

    it('should aggregate stats from multiple matches per player', async () => {
        const match1 = new Match({ externalId: '1', startedAt: new Date() });
        match1.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
        match1.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));

        const match2 = new Match({ externalId: '2', startedAt: new Date() });
        match2.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'AK47' }));
        match2.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Nick', victim: 'Roman', weapon: 'M16' }));

        mockRepository.findAll.mockResolvedValue({ matches: [match1, match2], total: 2 });

        const result = await useCase.execute();

        const roman = result.ranking.find((r) => r.playerName === 'Roman')!;
        expect(roman.totalKills).toBe(3);
        expect(roman.totalDeaths).toBe(1);
        expect(roman.matchesPlayed).toBe(2);

        const nick = result.ranking.find((r) => r.playerName === 'Nick')!;
        expect(nick.totalKills).toBe(1);
        expect(nick.totalDeaths).toBe(3);
        expect(nick.matchesPlayed).toBe(2);
    });

    it('should sort by totalKills desc, then totalDeaths asc', async () => {
        const match = new Match({ externalId: '1', startedAt: new Date() });
        match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Alpha', victim: 'Charlie', weapon: 'M16' }));
        match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Beta', victim: 'Charlie', weapon: 'M16' }));
        // Alpha and Beta both have 1 kill; Alpha has 0 deaths, Beta has 0 deaths, Charlie has 0 kills 2 deaths
        // Add a death to Beta so tiebreaker kicks in
        match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Charlie', victim: 'Beta', weapon: 'AK47' }));

        mockRepository.findAll.mockResolvedValue({ matches: [match], total: 1 });

        const result = await useCase.execute();

        // Alpha: 1 kill, 0 deaths | Beta: 1 kill, 1 death | Charlie: 1 kill, 2 deaths
        expect(result.ranking[0].playerName).toBe('Alpha');
        expect(result.ranking[1].playerName).toBe('Beta');
        expect(result.ranking[2].playerName).toBe('Charlie');
    });

    it('should return empty ranking when no matches exist', async () => {
        mockRepository.findAll.mockResolvedValue({ matches: [], total: 0 });

        const result = await useCase.execute();

        expect(result.ranking).toEqual([]);
    });

    it('should include sequential position numbers', async () => {
        const match = new Match({ externalId: '1', startedAt: new Date() });
        match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'A', victim: 'B', weapon: 'M16' }));
        match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'A', victim: 'C', weapon: 'M16' }));

        mockRepository.findAll.mockResolvedValue({ matches: [match], total: 1 });

        const result = await useCase.execute();

        expect(result.ranking[0].position).toBe(1);
        expect(result.ranking[1].position).toBe(2);
        expect(result.ranking[2].position).toBe(3);
    });
});
