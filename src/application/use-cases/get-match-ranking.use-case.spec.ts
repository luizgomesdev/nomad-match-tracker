import { GetMatchRankingUseCase } from './get-match-ranking.use-case';
import { MatchRepository } from '../../domain/repositories/match.repository';
import { Match } from '../../domain/entities/match';
import { KillEvent } from '../../domain/entities/kill-event';
import { MatchNotFoundError } from '../../domain/errors/match-not-found.error';

describe('GetMatchRankingUseCase', () => {
    let useCase: GetMatchRankingUseCase;
    let mockRepository: jest.Mocked<MatchRepository>;

    beforeEach(() => {
        mockRepository = {
            save: jest.fn(),
            saveMany: jest.fn(),
            findById: jest.fn(),
            findByExternalId: jest.fn(),
            findAll: jest.fn(),
        };

        useCase = new GetMatchRankingUseCase(mockRepository);
    });

    it('should return ranking for an existing match', async () => {
        const match = new Match({ externalId: '11348965', startedAt: new Date() });
        match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
        mockRepository.findById.mockResolvedValue(match);

        const result = await useCase.execute({ matchId: 'some-uuid' });

        expect(result.ranking).toHaveLength(2);
        expect(result.ranking[0]).toEqual({ playerName: 'Roman', kills: 1, deaths: 0, preferredWeapon: 'M16', killStreak: 1, position: 1 });
        expect(result.ranking[1]).toEqual({ playerName: 'Nick', kills: 0, deaths: 1, preferredWeapon: null, killStreak: 0, position: 2 });
    });

    it('should throw MatchNotFoundError when match does not exist', async () => {
        mockRepository.findById.mockResolvedValue(null);

        await expect(useCase.execute({ matchId: 'non-existent' }))
            .rejects
            .toThrow(MatchNotFoundError);
    });
});
