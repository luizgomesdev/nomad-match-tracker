import { LogLineParser } from './log-line-parser';

describe('LogLineParser', () => {
    let parser: LogLineParser;

    beforeEach(() => {
        parser = new LogLineParser();
    });

    it('should parse a match start line', () => {
        const line = '23/04/2019 15:34:22 - New match 11348965 has started';

        const result = parser.parse(line);

        expect(result).toEqual({
            type: 'MATCH_START',
            timestamp: new Date(2019, 3, 23, 15, 34, 22),
            matchId: '11348965',
        });
    });

    it('should parse a player kill line', () => {
        const line = '23/04/2019 15:36:04 - Roman killed Nick using M16';

        const result = parser.parse(line);

        expect(result).toEqual({
            type: 'PLAYER_KILL',
            timestamp: new Date(2019, 3, 23, 15, 36, 4),
            killer: 'Roman',
            victim: 'Nick',
            weapon: 'M16',
        });
    });

    it('should parse a world kill line', () => {
        const line = '23/04/2019 15:36:33 - <WORLD> killed Nick by DROWN';

        const result = parser.parse(line);

        expect(result).toEqual({
            type: 'WORLD_KILL',
            timestamp: new Date(2019, 3, 23, 15, 36, 33),
            victim: 'Nick',
            cause: 'DROWN',
        });
    });

    it('should parse a match end line', () => {
        const line = '23/04/2019 15:39:22 - Match 11348965 has ended';

        const result = parser.parse(line);

        expect(result).toEqual({
            type: 'MATCH_END',
            timestamp: new Date(2019, 3, 23, 15, 39, 22),
            matchId: '11348965',
        });
    });

    it('should return unknown for unrecognized lines', () => {
        const line = 'some random text';

        const result = parser.parse(line);

        expect(result).toEqual({
            type: 'UNKNOWN',
            rawLine: 'some random text',
        });
    });

    it('should return unknown for empty lines', () => {
        const result = parser.parse('');

        expect(result).toEqual({
            type: 'UNKNOWN',
            rawLine: '',
        });
    });
});
