import { KillEvent } from './kill-event';

describe('KillEvent', () => {
    it('should create a player kill event', () => {
        const event = new KillEvent({
            timestamp: new Date(2019, 3, 23, 15, 36, 4),
            killer: 'Roman',
            victim: 'Nick',
            weapon: 'M16',
        });

        expect(event.killer).toBe('Roman');
        expect(event.victim).toBe('Nick');
        expect(event.weapon).toBe('M16');
        expect(event.isWorldKill).toBe(false);
    });

    it('should identify world kills automatically', () => {
        const event = new KillEvent({
            timestamp: new Date(2019, 3, 23, 15, 36, 33),
            killer: 'WORLD',
            victim: 'Nick',
            weapon: 'DROWN',
        });

        expect(event.isWorldKill).toBe(true);
    });
});
