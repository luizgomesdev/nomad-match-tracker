import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { DomainError } from '../../domain/errors/domain-error';
import { MatchNotFoundError } from '../../domain/errors/match-not-found.error';
import { DuplicateMatchError } from '../../domain/errors/duplicate-match.error';

@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter {
    private readonly errorStatusMap = new Map<string, number>([
        [MatchNotFoundError.name, HttpStatus.NOT_FOUND],
        [DuplicateMatchError.name, HttpStatus.CONFLICT],
    ]);

    catch(exception: DomainError, host: ArgumentsHost) {
        const response = host.switchToHttp().getResponse<Response>();
        const statusCode = this.errorStatusMap.get(exception.name) || HttpStatus.BAD_REQUEST;

        response.status(statusCode).json({
            statusCode,
            error: exception.name,
            message: exception.message,
        });
    }
}
