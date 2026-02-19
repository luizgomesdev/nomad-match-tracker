import { Match } from '../../../domain/entities/match';
import { KillEventMapper } from './kill-event.mapper';

interface PrismaKillEvent {
    timestamp: Date;
    killer: string;
    victim: string;
    weapon: string;
    isWorldKill: boolean;
}

interface PrismaMatchWithEvents {
    id: string;
    externalId: string;
    startedAt: Date;
    endedAt: Date | null;
    killEvents: PrismaKillEvent[];
}

export class MatchMapper {
    static toDomain(raw: PrismaMatchWithEvents): Match {
        const match = new Match({
            id: raw.id,
            externalId: raw.externalId,
            startedAt: raw.startedAt,
        });

        for (const event of raw.killEvents) {
            match.addKillEvent(KillEventMapper.toDomain(event));
        }

        if (raw.endedAt) {
            match.end(raw.endedAt);
        }

        return match;
    }
}
