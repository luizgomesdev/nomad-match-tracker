import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { LogUploadController } from './log-upload.controller';
import { INJECTION_TOKENS } from '../../infrastructure/di/injection-tokens';
import { PrismaMatchRepository } from '../../infrastructure/persistence/prisma/repositories/prisma-match.repository';
import { ParseLogFileUseCase } from '../../application/use-cases/parse-log-file.use-case';
import { LogParser } from '../../domain/services/log-parser';

@Module({
    imports: [
        MulterModule.register({
            limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
        }),
    ],
    controllers: [LogUploadController],
    providers: [
        { provide: INJECTION_TOKENS.MATCH_REPOSITORY, useClass: PrismaMatchRepository },
        { provide: LogParser, useValue: new LogParser() },
        ParseLogFileUseCase,
    ],
})
export class LogUploadModule {}
