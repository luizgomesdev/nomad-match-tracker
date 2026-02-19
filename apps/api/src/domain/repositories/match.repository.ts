import { Match } from '../entities/match';

export interface MatchRepository {
    save(match: Match): Promise<void>;
    saveMany(matches: Match[]): Promise<void>;
    findById(id: string): Promise<Match | null>;
    findByExternalId(externalId: string): Promise<Match | null>;
    findAll(): Promise<Match[]>;
}
