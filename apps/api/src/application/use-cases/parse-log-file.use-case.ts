import { MatchRepository } from '../../domain/repositories/match.repository';
import { LogParser } from '../../domain/services/log-parser';

interface ParseLogFileInput {
    fileContent: string;
}

interface ParseLogFileOutput {
    matchCount: number;
    matches: { externalId: string }[];
}

export class ParseLogFileUseCase {
    constructor(
        private readonly logParser: LogParser,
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
