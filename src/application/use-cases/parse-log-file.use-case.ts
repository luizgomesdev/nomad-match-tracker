import { Injectable, Inject } from '@nestjs/common';
import type { MatchRepository } from '../../domain/repositories/match.repository';
import { LogParser } from '../../domain/services/log-parser';
import { INJECTION_TOKENS } from '../../infrastructure/di/injection-tokens';

export interface ParseLogFileInput {
    fileContent: string;
}

export interface ParseLogFileOutput {
    matchCount: number;
    matches: { externalId: string }[];
}

@Injectable()
export class ParseLogFileUseCase {
    constructor(
        private readonly logParser: LogParser,
        @Inject(INJECTION_TOKENS.MATCH_REPOSITORY)
        private readonly matchRepository: MatchRepository,
    ) {}

    async execute(input: ParseLogFileInput): Promise<ParseLogFileOutput> {
        const matches = this.logParser.parse(input.fileContent);

        await this.matchRepository.saveMany(matches);

        return {
            matchCount: matches.length,
            matches: matches.map((match) => ({
                externalId: match.externalId,
            })),
        };
    }
}
