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

    it('should list matches with default pagination', async () => {
        const match = new Match({ externalId: '11348965', startedAt: new Date() });
        match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
        match.end(new Date());
        mockRepository.findAll.mockResolvedValue({ matches: [match], total: 1 });

        const result = await useCase.execute();

        expect(result.matches).toHaveLength(1);
        expect(result.matches[0].externalId).toBe('11348965');
        expect(result.matches[0].playerCount).toBe(2);
        expect(result.meta).toEqual({ total: 1, page: 1, limit: 10, totalPages: 1 });
        expect(mockRepository.findAll).toHaveBeenCalledWith({ skip: 0, take: 10 });
    });

    it('should return empty list when no matches exist', async () => {
        mockRepository.findAll.mockResolvedValue({ matches: [], total: 0 });

        const result = await useCase.execute();

        expect(result.matches).toEqual([]);
        expect(result.meta).toEqual({ total: 0, page: 1, limit: 10, totalPages: 0 });
    });

    it('should calculate skip from page and limit', async () => {
        mockRepository.findAll.mockResolvedValue({ matches: [], total: 20 });

        const result = await useCase.execute({ page: 3, limit: 5 });

        expect(mockRepository.findAll).toHaveBeenCalledWith({ skip: 10, take: 5 });
        expect(result.meta).toEqual({ total: 20, page: 3, limit: 5, totalPages: 4 });
    });

    it('should calculate totalPages correctly with remainder', async () => {
        mockRepository.findAll.mockResolvedValue({ matches: [], total: 7 });

        const result = await useCase.execute({ page: 1, limit: 3 });

        expect(result.meta.totalPages).toBe(3);
    });
});
