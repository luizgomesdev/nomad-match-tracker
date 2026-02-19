import { Match } from './match';
import { KillEvent } from './kill-event';

describe('Match', () => {
    let match: Match;

    beforeEach(() => {
        match = new Match({
            externalId: '11348961',
            startedAt: new Date(2020, 3, 24, 16, 14, 22),
        });
    });

    it('should create a match with basic properties', () => {
        expect(match.externalId).toBe('11348961');
        expect(match.endedAt).toBeNull();
    });

    it('should add kill events', () => {
        match.addKillEvent(new KillEvent({
            timestamp: new Date(2020, 3, 24, 16, 26, 12),
            killer: 'Roman',
            victim: 'Marcus',
            weapon: 'M16',
        }));

        expect(match.getKillEvents()).toHaveLength(1);
    });

    it('should end a match', () => {
        const endDate = new Date(2020, 3, 24, 20, 19, 22);
        match.end(endDate);

        expect(match.endedAt).toEqual(endDate);
    });

    it('should collect unique player names', () => {
        match.addKillEvent(new KillEvent({
            timestamp: new Date(),
            killer: 'Roman',
            victim: 'Marcus',
            weapon: 'M16',
        }));
        match.addKillEvent(new KillEvent({
            timestamp: new Date(),
            killer: 'WORLD',
            victim: 'Marcus',
            weapon: 'DROWN',
        }));

        const players = match.getPlayerNames();

        expect(players).toContain('Roman');
        expect(players).toContain('Marcus');
        expect(players).not.toContain('WORLD');
        expect(players).toHaveLength(2);
    });

    it('should throw error when exceeding 20 players', () => {
        // Add 20 unique players
        for (let i = 0; i < 10; i++) {
            match.addKillEvent(new KillEvent({
                timestamp: new Date(),
                killer: `Player${i}`,
                victim: `Player${i + 10}`,
                weapon: 'M16',
            }));
        }

        // 21st player should throw
        expect(() => {
            match.addKillEvent(new KillEvent({
                timestamp: new Date(),
                killer: 'Player99',
                victim: 'Player0',
                weapon: 'M16',
            }));
        }).toThrow('Match cannot have more than 20 players');
    });

    describe('getPlayerStats', () => {
        it('should calculate frags and deaths correctly', () => {
            // Reproducing match 11348961 from the test spec
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Marcus', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Marcus', victim: 'Jhon', weapon: 'AK47' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Bryian', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Bryan', victim: 'Marcus', weapon: 'AK47' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'WORLD', victim: 'Marcus', weapon: 'DROWN' }));

            const stats = match.getPlayerStats();

            // Roman: 2 kills, 0 deaths, preferred M16, streak 2
            expect(stats[0]).toEqual({ playerName: 'Roman', kills: 2, deaths: 0, preferredWeapon: 'M16', killStreak: 2 });
            // Bryan: 1 kill, 0 deaths, preferred AK47, streak 1
            expect(stats[1]).toEqual({ playerName: 'Bryan', kills: 1, deaths: 0, preferredWeapon: 'AK47', killStreak: 1 });
            // Marcus: 1 kill, 3 deaths, preferred AK47, streak 1
            expect(stats[2]).toEqual({ playerName: 'Marcus', kills: 1, deaths: 3, preferredWeapon: 'AK47', killStreak: 1 });
            // Jhon: 0 kills, 1 death, no preferred weapon, streak 0
            expect(stats[3]).toEqual({ playerName: 'Jhon', kills: 0, deaths: 1, preferredWeapon: null, killStreak: 0 });
            // Bryian: 0 kills, 1 death, no preferred weapon, streak 0
            expect(stats[4]).toEqual({ playerName: 'Bryian', kills: 0, deaths: 1, preferredWeapon: null, killStreak: 0 });
        });

        it('should not count world kills as frags', () => {
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'WORLD', victim: 'Nick', weapon: 'DROWN' }));

            const stats = match.getPlayerStats();

            expect(stats[0]).toEqual({ playerName: 'Nick', kills: 0, deaths: 1, preferredWeapon: null, killStreak: 0 });
        });

        it('should return preferredWeapon as the weapon with most kills', () => {
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'AK47' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));

            const stats = match.getPlayerStats();
            const roman = stats.find((s) => s.playerName === 'Roman')!;

            expect(roman.preferredWeapon).toBe('M16');
        });

        it('should return preferredWeapon null for player with no kills', () => {
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'WORLD', victim: 'Nick', weapon: 'DROWN' }));

            const stats = match.getPlayerStats();
            const nick = stats.find((s) => s.playerName === 'Nick')!;

            expect(nick.preferredWeapon).toBeNull();
        });

        it('should return first weapon found when there is a tie', () => {
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'AK47' }));

            const stats = match.getPlayerStats();
            const roman = stats.find((s) => s.playerName === 'Roman')!;

            // Both weapons have 1 kill, should return the first one encountered
            expect(roman.preferredWeapon).toBe('M16');
        });

        it('should track kill streak of consecutive kills without dying', () => {
            // Roman kills 3 times without dying → streak 3
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));

            const stats = match.getPlayerStats();
            const roman = stats.find((s) => s.playerName === 'Roman')!;

            expect(roman.killStreak).toBe(3);
        });

        it('should reset streak on death and track the max', () => {
            // Roman: kill, kill, dies, kill → max streak 2
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Nick', victim: 'Roman', weapon: 'AK47' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));

            const stats = match.getPlayerStats();
            const roman = stats.find((s) => s.playerName === 'Roman')!;

            expect(roman.killStreak).toBe(2);
        });

        it('should reset streak on WORLD death', () => {
            // Roman: kill, WORLD kills Roman, kill → max streak 1
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'WORLD', victim: 'Roman', weapon: 'DROWN' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));

            const stats = match.getPlayerStats();
            const roman = stats.find((s) => s.playerName === 'Roman')!;

            expect(roman.killStreak).toBe(1);
        });

        it('should return killStreak 0 for player with no kills', () => {
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'WORLD', victim: 'Nick', weapon: 'DROWN' }));

            const stats = match.getPlayerStats();
            const nick = stats.find((s) => s.playerName === 'Nick')!;

            expect(nick.killStreak).toBe(0);
        });

        it('should sort by kills desc, then deaths asc', () => {
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'A', victim: 'C', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'B', victim: 'C', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'WORLD', victim: 'A', weapon: 'DROWN' }));

            const stats = match.getPlayerStats();

            // A and B both have 1 kill, but A has 1 death and B has 0
            expect(stats[0].playerName).toBe('B');
            expect(stats[1].playerName).toBe('A');
        });
    });

    describe('getAwards', () => {
        it('should award Undefeated when winner has 0 deaths', () => {
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));

            const awards = match.getAwards();

            expect(awards).toContainEqual({ name: 'Undefeated', playerName: 'Roman' });
        });

        it('should not award Undefeated when winner has deaths', () => {
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Nick', victim: 'Roman', weapon: 'AK47' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));

            const awards = match.getAwards();

            expect(awards.find((a) => a.name === 'Undefeated')).toBeUndefined();
        });

        it('should award Frenzy when player gets 5 kills within 1 minute', () => {
            const base = new Date(2020, 0, 1, 12, 0, 0);
            match.addKillEvent(new KillEvent({ timestamp: new Date(base.getTime()), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(base.getTime() + 10_000), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(base.getTime() + 20_000), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(base.getTime() + 30_000), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(base.getTime() + 50_000), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));

            const awards = match.getAwards();

            expect(awards).toContainEqual({ name: 'Frenzy', playerName: 'Roman' });
        });

        it('should not award Frenzy when 5 kills are spread over more than 1 minute', () => {
            const base = new Date(2020, 0, 1, 12, 0, 0);
            match.addKillEvent(new KillEvent({ timestamp: new Date(base.getTime()), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(base.getTime() + 20_000), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(base.getTime() + 40_000), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(base.getTime() + 60_000), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(base.getTime() + 80_000), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));

            const awards = match.getAwards();

            expect(awards.find((a) => a.name === 'Frenzy')).toBeUndefined();
        });

        it('should return both awards when conditions are met', () => {
            const base = new Date(2020, 0, 1, 12, 0, 0);
            match.addKillEvent(new KillEvent({ timestamp: new Date(base.getTime()), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(base.getTime() + 10_000), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(base.getTime() + 20_000), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(base.getTime() + 30_000), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(base.getTime() + 40_000), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));

            const awards = match.getAwards();

            expect(awards).toHaveLength(2);
            expect(awards).toContainEqual({ name: 'Undefeated', playerName: 'Roman' });
            expect(awards).toContainEqual({ name: 'Frenzy', playerName: 'Roman' });
        });

        it('should return empty array for match with no kill events', () => {
            expect(match.getAwards()).toEqual([]);
        });

        it('should return empty array for match with only WORLD kills', () => {
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'WORLD', victim: 'Nick', weapon: 'DROWN' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'WORLD', victim: 'Roman', weapon: 'DROWN' }));

            expect(match.getAwards()).toEqual([]);
        });
    });

    describe('getWinner', () => {
        it('should return the player with most kills', () => {
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Marcus', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Roman', victim: 'Nick', weapon: 'M16' }));
            match.addKillEvent(new KillEvent({ timestamp: new Date(), killer: 'Marcus', victim: 'Nick', weapon: 'AK47' }));

            const winner = match.getWinner();

            expect(winner?.playerName).toBe('Roman');
            expect(winner?.kills).toBe(2);
        });

        it('should return null for a match with no kills', () => {
            expect(match.getWinner()).toBeNull();
        });
    });
});
