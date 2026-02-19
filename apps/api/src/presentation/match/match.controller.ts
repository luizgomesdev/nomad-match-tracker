import { Controller, Get, Param, HttpStatus } from '@nestjs/common';
import { ListMatchesUseCase } from '../../application/use-cases/list-matches.use-case';
import { GetMatchDetailsUseCase } from '../../application/use-cases/get-match-details.use-case';
import { GetMatchRankingUseCase } from '../../application/use-cases/get-match-ranking.use-case';
import { GetGlobalRankingUseCase } from '../../application/use-cases/get-global-ranking.use-case';

@Controller('api/matches')
export class MatchController {
    constructor(
        private readonly listMatches: ListMatchesUseCase,
        private readonly getMatchDetails: GetMatchDetailsUseCase,
        private readonly getMatchRanking: GetMatchRankingUseCase,
        private readonly getGlobalRanking: GetGlobalRankingUseCase,
    ) {}

    @Get()
    async list() {
        const result = await this.listMatches.execute();

        return {
            statusCode: HttpStatus.OK,
            data: result.matches,
            meta: { total: result.total },
        };
    }

    @Get('ranking/global')
    async globalRanking() {
        const result = await this.getGlobalRanking.execute();

        return {
            statusCode: HttpStatus.OK,
            data: result,
        };
    }

    @Get(':id')
    async details(@Param('id') id: string) {
        const result = await this.getMatchDetails.execute({ matchId: id });

        return {
            statusCode: HttpStatus.OK,
            data: result,
        };
    }

    @Get(':id/ranking')
    async ranking(@Param('id') id: string) {
        const result = await this.getMatchRanking.execute({ matchId: id });

        return {
            statusCode: HttpStatus.OK,
            data: result,
        };
    }
}
