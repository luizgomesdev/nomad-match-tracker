import { DomainError } from './domain-error';

export class MatchNotFoundError extends DomainError {
    constructor(id: string) {
        super(`Match with id '${id}' was not found`);
    }
}
