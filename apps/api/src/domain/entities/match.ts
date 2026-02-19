import { KillEvent } from './kill-event';

const MAX_PLAYERS_PER_MATCH = 20;

interface PlayerStatsAccumulator {
    kills: number;
    deaths: number;
    weaponKills: Map<string, number>;
    currentStreak: number;
    maxStreak: number;
}

export interface PlayerMatchStats {
    playerName: string;
    kills: number;
    deaths: number;
    preferredWeapon: string | null;
    killStreak: number;
}

export class Match {
    readonly id?: string;
    readonly externalId: string;
    readonly startedAt: Date;
    endedAt: Date | null;
    private readonly killEvents: KillEvent[] = [];

    constructor(props: {
        id?: string;
        externalId: string;
        startedAt: Date;
    }) {
        this.id = props.id;
        this.externalId = props.externalId;
        this.startedAt = props.startedAt;
        this.endedAt = null;
    }

    addKillEvent(event: KillEvent): void {
        const players = this.getPlayerNames();
        const newPlayers = [event.killer, event.victim].filter(
            (name) => name !== 'WORLD' && !players.includes(name),
        );

        if (players.length + newPlayers.length > MAX_PLAYERS_PER_MATCH) {
            throw new Error(`Match cannot have more than ${MAX_PLAYERS_PER_MATCH} players`);
        }

        this.killEvents.push(event);
    }

    end(endedAt: Date): void {
        this.endedAt = endedAt;
    }

    getKillEvents(): KillEvent[] {
        return [...this.killEvents];
    }

    getPlayerNames(): string[] {
        const names = new Set<string>();

        for (const event of this.killEvents) {
            if (event.killer !== 'WORLD') {
                names.add(event.killer);
            }
            names.add(event.victim);
        }

        return Array.from(names);
    }

    getPlayerStats(): PlayerMatchStats[] {
        const statsMap = new Map<string, PlayerStatsAccumulator>();

        // Initialize all players with 0 kills and 0 deaths
        for (const name of this.getPlayerNames()) {
            statsMap.set(name, { kills: 0, deaths: 0, weaponKills: new Map(), currentStreak: 0, maxStreak: 0 });
        }

        for (const event of this.killEvents) {
            const victimStats = statsMap.get(event.victim)!;
            victimStats.deaths += 1;
            victimStats.currentStreak = 0;

            // WORLD kills don't count as frags
            if (!event.isWorldKill) {
                const killerStats = statsMap.get(event.killer)!;
                killerStats.kills += 1;
                killerStats.currentStreak += 1;

                if (killerStats.currentStreak > killerStats.maxStreak) {
                    killerStats.maxStreak = killerStats.currentStreak;
                }

                const currentCount = killerStats.weaponKills.get(event.weapon) ?? 0;
                killerStats.weaponKills.set(event.weapon, currentCount + 1);
            }
        }

        return Array.from(statsMap.entries())
            .map(([playerName, stats]) => {
                let preferredWeapon: string | null = null;
                let maxKills = 0;

                for (const [weapon, count] of stats.weaponKills) {
                    if (count > maxKills) {
                        maxKills = count;
                        preferredWeapon = weapon;
                    }
                }

                return {
                    playerName,
                    kills: stats.kills,
                    deaths: stats.deaths,
                    preferredWeapon,
                    killStreak: stats.maxStreak,
                };
            })
            .sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);
    }

    getWinner(): PlayerMatchStats | null {
        const stats = this.getPlayerStats();
        return stats.length > 0 ? stats[0] : null;
    }
}
