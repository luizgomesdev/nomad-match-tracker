export class LogLineParser {
    parse(line: string) {
        const parts = line.split(' - ');

        if (parts.length < 2) {
            return { type: 'UNKNOWN' as const, rawLine: line };
        }

        const [rawTimestamp, content] = parts;
        const timestamp = this.parseTimestamp(rawTimestamp);

        if (content.startsWith('New match') && content.endsWith('has started')) {
            const matchId = content.split(' ')[2];
            return { type: 'MATCH_START' as const, timestamp, matchId };
        }

        if (content.startsWith('<WORLD> killed')) {
            const afterKilled = content.replace('<WORLD> killed ', '');
            const [victim, cause] = afterKilled.split(' by ');
            return { type: 'WORLD_KILL' as const, timestamp, victim, cause };
        }

        if (content.includes(' killed ') && content.includes(' using ')) {
            const [killer, rest] = content.split(' killed ');
            const [victim, weapon] = rest.split(' using ');
            return { type: 'PLAYER_KILL' as const, timestamp, killer, victim, weapon };
        }

        if (content.startsWith('Match') && content.endsWith('has ended')) {
            const matchId = content.split(' ')[1];
            return { type: 'MATCH_END' as const, timestamp, matchId };
        }

        return { type: 'UNKNOWN' as const, rawLine: line };
    }

    private parseTimestamp(raw: string): Date {
        const [date, time] = raw.split(' ');
        const [day, month, year] = date.split('/').map(Number);
        const [hours, minutes, seconds] = time.split(':').map(Number);
        return new Date(year, month - 1, day, hours, minutes, seconds);
    }
}
