import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { MatchRepository } from '../../../../domain/repositories/match.repository';
import { Match } from '../../../../domain/entities/match';
import { MatchMapper } from '../../mappers/match.mapper';
import { KillEventMapper } from '../../mappers/kill-event.mapper';

@Injectable()
export class PrismaMatchRepository implements MatchRepository {
    constructor(private readonly prisma: PrismaService) {}

    async save(match: Match): Promise<void> {
        await this.prisma.match.create({
            data: {
                externalId: match.externalId,
                startedAt: match.startedAt,
                endedAt: match.endedAt,
                killEvents: {
                    create: match.getKillEvents().map((event) =>
                        KillEventMapper.toPrisma(event),
                    ),
                },
            },
        });
    }

    async saveMany(matches: Match[]): Promise<void> {
        for (const match of matches) {
            await this.prisma.match.create({
                data: {
                    externalId: match.externalId,
                    startedAt: match.startedAt,
                    endedAt: match.endedAt,
                    killEvents: {
                        create: match.getKillEvents().map((event) => ({
                            timestamp: event.timestamp,
                            killer: event.killer,
                            victim: event.victim,
                            weapon: event.weapon,
                            isWorldKill: event.isWorldKill,
                        })),
                    },
                },
            });
        }
    }

    async findById(id: string): Promise<Match | null> {
        const raw = await this.prisma.match.findUnique({
            where: { id },
            include: { killEvents: true },
        });

        if (!raw) return null;

        return MatchMapper.toDomain(raw);
    }

    async findByExternalId(externalId: string): Promise<Match | null> {
        const raw = await this.prisma.match.findUnique({
            where: { externalId },
            include: { killEvents: true },
        });

        if (!raw) return null;

        return MatchMapper.toDomain(raw);
    }

    async findAll(): Promise<Match[]> {
        const raw = await this.prisma.match.findMany({
            include: { killEvents: true },
            orderBy: { startedAt: 'desc' },
        });

        return raw.map(MatchMapper.toDomain);
    }
}
