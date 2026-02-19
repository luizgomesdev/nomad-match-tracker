import { KillEvent } from '../entities/kill-event';
import { Match } from '../entities/match';
import { LogLineParser } from './log-line-parser';

export class LogParser {
    private readonly lineParser = new LogLineParser();

    parse(content: string): Match[] {
        const lines = content.split('\n');
        const matches: Match[] = [];
        let currentMatch: Match | null = null;

        for (const line of lines) {
            const trimmed = line.trim();

            if (trimmed === '') {
                continue;
            }

            const event = this.lineParser.parse(trimmed);

            switch (event.type) {
                case 'MATCH_START':
                    currentMatch = new Match({
                        externalId: event.matchId,
                        startedAt: event.timestamp,
                    });
                    matches.push(currentMatch);
                    break;

                case 'PLAYER_KILL':
                    if (currentMatch) {
                        currentMatch.addKillEvent(new KillEvent({
                            timestamp: event.timestamp,
                            killer: event.killer,
                            victim: event.victim,
                            weapon: event.weapon,
                        }));
                    }
                    break;

                case 'WORLD_KILL':
                    if (currentMatch) {
                        currentMatch.addKillEvent(new KillEvent({
                            timestamp: event.timestamp,
                            killer: 'WORLD',
                            victim: event.victim,
                            weapon: event.cause,
                        }));
                    }
                    break;

                case 'MATCH_END':
                    if (currentMatch) {
                        currentMatch.end(event.timestamp);
                        currentMatch = null;
                    }
                    break;
            }
        }

        return matches;
    }
}
