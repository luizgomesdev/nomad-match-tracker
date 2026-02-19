import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { MatchRepository, FindAllOptions, FindAllResult } from '../../../../domain/repositories/match.repository';
import { Match } from '../../../../domain/entities/match';
import { MatchMapper } from '../../mappers/match.mapper';
import { KillEventMapper } from '../../mappers/kill-event.mapper';
import { DuplicateMatchError } from '../../../../domain/errors/duplicate-match.error';

@Injectable()
export class PrismaMatchRepository implements MatchRepository {
    constructor(private readonly prisma: PrismaService) {}

    async save(match: Match): Promise<void> {
        await this.createMatch(this.prisma, match);
    }

    async saveMany(matches: Match[]): Promise<void> {
        await this.prisma.$transaction(async (tx) => {
            for (const match of matches) {
                await this.createMatch(tx, match);
            }
        });
    }

    private async createMatch(client: Pick<PrismaService, 'match'>, match: Match): Promise<void> {
        try {
            await client.match.create({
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
        } catch (error: unknown) {
            if (
                typeof error === 'object' &&
                error !== null &&
                'code' in error &&
                (error as { code: string }).code === 'P2002'
            ) {
                throw new DuplicateMatchError(match.externalId);
            }
            throw error;
        }
    }

    async findById(id: string): Promise<Match | null> {
        const raw = await this.prisma.match.findUnique({
            where: { id },
            include: { killEvents: { orderBy: { timestamp: 'asc' } } },
        });

        if (!raw) return null;

        return MatchMapper.toDomain(raw);
    }

    async findByExternalId(externalId: string): Promise<Match | null> {
        const raw = await this.prisma.match.findUnique({
            where: { externalId },
            include: { killEvents: { orderBy: { timestamp: 'asc' } } },
        });

        if (!raw) return null;

        return MatchMapper.toDomain(raw);
    }

    async findAll(options?: FindAllOptions): Promise<FindAllResult> {
        const [raw, total] = await Promise.all([
            this.prisma.match.findMany({
                include: { killEvents: { orderBy: { timestamp: 'asc' } } },
                orderBy: { startedAt: 'desc' },
                skip: options?.skip,
                take: options?.take,
            }),
            this.prisma.match.count(),
        ]);

        return { matches: raw.map(MatchMapper.toDomain), total };
    }
}
