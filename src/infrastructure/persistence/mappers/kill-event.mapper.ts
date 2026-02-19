import { KillEvent } from '../../../domain/entities/kill-event';

interface PrismaKillEvent {
    timestamp: Date;
    killer: string;
    victim: string;
    weapon: string;
    isWorldKill: boolean;
}

export class KillEventMapper {
    static toDomain(raw: PrismaKillEvent): KillEvent {
        return new KillEvent({
            timestamp: raw.timestamp,
            killer: raw.killer,
            victim: raw.victim,
            weapon: raw.weapon,
        });
    }

    static toPrisma(event: KillEvent) {
        return {
            timestamp: event.timestamp,
            killer: event.killer,
            victim: event.victim,
            weapon: event.weapon,
            isWorldKill: event.isWorldKill,
        };
    }
}
