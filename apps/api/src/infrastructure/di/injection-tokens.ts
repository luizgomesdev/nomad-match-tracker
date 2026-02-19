export const INJECTION_TOKENS = {
    MATCH_REPOSITORY: Symbol('MatchRepository'),
    LOG_PARSER: Symbol('LogParser'),
    PARSE_LOG_FILE: Symbol('ParseLogFileUseCase'),
    GET_MATCH_RANKING: Symbol('GetMatchRankingUseCase'),
    LIST_MATCHES: Symbol('ListMatchesUseCase'),
    GET_MATCH_DETAILS: Symbol('GetMatchDetailsUseCase'),
} as const;
