import { Controller, Get, Param, Query, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { ListMatchesUseCase } from '../../application/use-cases/list-matches.use-case';
import { GetMatchDetailsUseCase } from '../../application/use-cases/get-match-details.use-case';
import { GetMatchRankingUseCase } from '../../application/use-cases/get-match-ranking.use-case';
import { GetGlobalRankingUseCase } from '../../application/use-cases/get-global-ranking.use-case';

@ApiTags('Matches')
@Controller('api/matches')
export class MatchController {
    constructor(
        private readonly listMatches: ListMatchesUseCase,
        private readonly getMatchDetails: GetMatchDetailsUseCase,
        private readonly getMatchRanking: GetMatchRankingUseCase,
        private readonly getGlobalRanking: GetGlobalRankingUseCase,
    ) {}

    @Get()
    @ApiOperation({ summary: 'List matches with pagination' })
    @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
    @ApiResponse({ status: 200, description: 'Paginated list of matches' })
    async list(
        @Query('page') rawPage?: string,
        @Query('limit') rawLimit?: string,
    ) {
        const page = rawPage ? Number(rawPage) : undefined;
        const limit = rawLimit ? Number(rawLimit) : undefined;

        const result = await this.listMatches.execute({ page, limit });

        return {
            statusCode: HttpStatus.OK,
            data: result.matches,
            meta: result.meta,
        };
    }

    @Get('ranking/global')
    @ApiOperation({ summary: 'Get global player ranking across all matches' })
    @ApiResponse({ status: 200, description: 'Global ranking of all players' })
    async globalRanking() {
        const result = await this.getGlobalRanking.execute();

        return {
            statusCode: HttpStatus.OK,
            data: result,
        };
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get match details including kill events and awards' })
    @ApiParam({ name: 'id', description: 'Match UUID' })
    @ApiResponse({ status: 200, description: 'Match details' })
    @ApiResponse({ status: 404, description: 'Match not found' })
    async details(@Param('id') id: string) {
        const result = await this.getMatchDetails.execute({ matchId: id });

        return {
            statusCode: HttpStatus.OK,
            data: result,
        };
    }

    @Get(':id/ranking')
    @ApiOperation({ summary: 'Get player ranking for a specific match' })
    @ApiParam({ name: 'id', description: 'Match UUID' })
    @ApiResponse({ status: 200, description: 'Match ranking' })
    @ApiResponse({ status: 404, description: 'Match not found' })
    async ranking(@Param('id') id: string) {
        const result = await this.getMatchRanking.execute({ matchId: id });

        return {
            statusCode: HttpStatus.OK,
            data: result,
        };
    }
}
