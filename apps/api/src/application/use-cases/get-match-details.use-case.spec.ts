import { GetMatchDetailsUseCase } from './get-match-details.use-case';
import { MatchRepository } from '../../domain/repositories/match.repository';
import { Match } from '../../domain/entities/match';
import { KillEvent } from '../../domain/entities/kill-event';
import { MatchNotFoundError } from '../../domain/errors/match-not-found.error';

describe('GetMatchDetailsUseCase', () => {
    let useCase: GetMatchDetailsUseCase;
    let mockRepository: jest.Mocked<MatchRepository>;

    beforeEach(() => {
        mockRepository = {
            save: jest.fn(),
            saveMany: jest.fn(),
            findById: jest.fn(),
            findByExternalId: jest.fn(),
            findAll: jest.fn(),
        };

        useCase = new GetMatchDetailsUseCase(mockRepository);
    });

    it('should return full match details', async () => {
        const match = new Match({ externalId: '11348965', startedAt: new Date(2019, 3, 23) });
        match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
        match.end(new Date(2019, 3, 23, 1));
        mockRepository.findById.mockResolvedValue(match);

        const result = await useCase.execute({ matchId: 'some-uuid' });

        expect(result.externalId).toBe('11348965');
        expect(result.ranking).toHaveLength(2);
        expect(result.killEvents).toHaveLength(1);
        expect(result.killEvents[0].killer).toBe('Roman');
        expect(result.killEvents[0].victim).toBe('Nick');
        expect(result.endedAt).not.toBeNull();
        expect(result.awards).toContainEqual({ name: 'Undefeated', playerName: 'Roman' });
    });

    it('should throw MatchNotFoundError when match does not exist', async () => {
        mockRepository.findById.mockResolvedValue(null);

        await expect(useCase.execute({ matchId: 'non-existent' }))
            .rejects
            .toThrow(MatchNotFoundError);
    });
});
