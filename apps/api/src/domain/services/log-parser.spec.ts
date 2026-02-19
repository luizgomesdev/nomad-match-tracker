import { LogParser } from './log-parser';

describe('LogParser', () => {
    let parser: LogParser;

    beforeEach(() => {
        parser = new LogParser();
    });

    it('should parse a single match', () => {
        const log = [
            '23/04/2019 15:34:22 - New match 11348965 has started',
            '23/04/2019 15:36:04 - Roman killed Nick using M16',
            '23/04/2019 15:36:33 - <WORLD> killed Nick by DROWN',
            '23/04/2019 15:39:22 - Match 11348965 has ended',
        ].join('\n');

        const matches = parser.parse(log);

        expect(matches).toHaveLength(1);
        expect(matches[0].externalId).toBe('11348965');
        expect(matches[0].endedAt).not.toBeNull();
        expect(matches[0].getKillEvents()).toHaveLength(2);
    });

    it('should parse multiple matches from a single file', () => {
        const log = [
            '23/04/2019 15:34:22 - New match 11348965 has started',
            '23/04/2019 15:36:04 - Roman killed Nick using M16',
            '23/04/2019 15:39:22 - Match 11348965 has ended',
            '',
            '23/04/2021 16:14:22 - New match 11348966 has started',
            '23/04/2021 16:26:04 - Roman killed Marcus using M16',
            '23/04/2021 16:49:22 - Match 11348966 has ended',
        ].join('\n');

        const matches = parser.parse(log);

        expect(matches).toHaveLength(2);
        expect(matches[0].externalId).toBe('11348965');
        expect(matches[1].externalId).toBe('11348966');
    });

    it('should calculate correct stats from parsed match', () => {
        const log = [
            '24/04/2020 16:14:22 - New match 11348961 has started',
            '24/04/2020 16:26:12 - Roman killed Marcus using M16',
            '24/04/2020 16:35:56 - Marcus killed Jhon using AK47',
            '24/04/2020 17:12:34 - Roman killed Bryian using M16',
            '24/04/2020 18:26:14 - Bryan killed Marcus using AK47',
            '24/04/2020 19:36:33 - <WORLD> killed Marcus by DROWN',
            '24/04/2020 20:19:22 - Match 11348961 has ended',
        ].join('\n');

        const matches = parser.parse(log);
        const stats = matches[0].getPlayerStats();

        expect(stats[0]).toEqual({ playerName: 'Roman', kills: 2, deaths: 0, preferredWeapon: 'M16', killStreak: 2 });
        expect(stats[1]).toEqual({ playerName: 'Bryan', kills: 1, deaths: 0, preferredWeapon: 'AK47', killStreak: 1 });
        expect(stats[2]).toEqual({ playerName: 'Marcus', kills: 1, deaths: 3, preferredWeapon: 'AK47', killStreak: 1 });
    });

    it('should return empty array for empty input', () => {
        const matches = parser.parse('');

        expect(matches).toHaveLength(0);
    });

    it('should skip empty lines', () => {
        const log = [
            '',
            '23/04/2019 15:34:22 - New match 11348965 has started',
            '',
            '23/04/2019 15:36:04 - Roman killed Nick using M16',
            '',
            '23/04/2019 15:39:22 - Match 11348965 has ended',
            '',
        ].join('\n');

        const matches = parser.parse(log);

        expect(matches).toHaveLength(1);
        expect(matches[0].getKillEvents()).toHaveLength(1);
    });
});
