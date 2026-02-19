import { ListMatchesUseCase } from './list-matches.use-case';
import { MatchRepository } from '../../domain/repositories/match.repository';
import { Match } from '../../domain/entities/match';
import { KillEvent } from '../../domain/entities/kill-event';

describe('ListMatchesUseCase', () => {
    let useCase: ListMatchesUseCase;
    let mockRepository: jest.Mocked<MatchRepository>;

    beforeEach(() => {
        mockRepository = {
            save: jest.fn(),
            saveMany: jest.fn(),
            findById: jest.fn(),
            findByExternalId: jest.fn(),
            findAll: jest.fn(),
        };

        useCase = new ListMatchesUseCase(mockRepository);
    });

    it('should list all matches with summaries', async () => {
        const match = new Match({ externalId: '11348965', startedAt: new Date() });
        match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
        match.end(new Date());
        mockRepository.findAll.mockResolvedValue([match]);

        const result = await useCase.execute();

        expect(result.total).toBe(1);
        expect(result.matches[0].externalId).toBe('11348965');
        expect(result.matches[0].playerCount).toBe(2);
    });

    it('should return empty list when no matches exist', async () => {
        mockRepository.findAll.mockResolvedValue([]);

        const result = await useCase.execute();

        expect(result.total).toBe(0);
        expect(result.matches).toEqual([]);
    });
});
