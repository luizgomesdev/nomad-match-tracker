import { Match } from '../entities/match';

export interface FindAllOptions {
    skip?: number;
    take?: number;
}

export interface FindAllResult {
    matches: Match[];
    total: number;
}

export interface MatchRepository {
    save(match: Match): Promise<void>;
    saveMany(matches: Match[]): Promise<void>;
    findById(id: string): Promise<Match | null>;
    findByExternalId(externalId: string): Promise<Match | null>;
    findAll(options?: FindAllOptions): Promise<FindAllResult>;
}
