import { ParseLogFileUseCase } from './parse-log-file.use-case';
import { LogParser } from '../../domain/services/log-parser';
import { MatchRepository } from '../../domain/repositories/match.repository';

describe('ParseLogFileUseCase', () => {
    let useCase: ParseLogFileUseCase;
    let mockRepository: jest.Mocked<MatchRepository>;

    beforeEach(() => {
        mockRepository = {
            save: jest.fn(),
            saveMany: jest.fn(),
            findById: jest.fn(),
            findByExternalId: jest.fn(),
            findAll: jest.fn(),
        };

        useCase = new ParseLogFileUseCase(new LogParser(), mockRepository);
    });

    it('should parse log and save matches', async () => {
        const fileContent = [
            '23/04/2019 15:34:22 - New match 11348965 has started',
            '23/04/2019 15:36:04 - Roman killed Nick using M16',
            '23/04/2019 15:39:22 - Match 11348965 has ended',
        ].join('\n');

        const result = await useCase.execute({ fileContent });

        expect(result.matchCount).toBe(1);
        expect(result.matches[0].externalId).toBe('11348965');
        expect(mockRepository.saveMany).toHaveBeenCalledTimes(1);
    });

    it('should parse multiple matches', async () => {
        const fileContent = [
            '23/04/2019 15:34:22 - New match 11348965 has started',
            '23/04/2019 15:39:22 - Match 11348965 has ended',
            '',
            '23/04/2021 16:14:22 - New match 11348966 has started',
            '23/04/2021 16:49:22 - Match 11348966 has ended',
        ].join('\n');

        const result = await useCase.execute({ fileContent });

        expect(result.matchCount).toBe(2);
    });

    it('should return empty for empty file', async () => {
        const result = await useCase.execute({ fileContent: '' });

        expect(result.matchCount).toBe(0);
        expect(result.matches).toEqual([]);
    });
});
