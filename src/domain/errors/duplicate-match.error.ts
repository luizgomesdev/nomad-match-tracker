import { DomainError } from './domain-error';

export class DuplicateMatchError extends DomainError {
    constructor(externalId: string) {
        super(`Match with externalId '${externalId}' already exists`);
    }
}
