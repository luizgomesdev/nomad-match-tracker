import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { PrismaModule } from './infrastructure/persistence/prisma/prisma.module';
import { LogUploadModule } from './presentation/log-upload/log-upload.module';
import { MatchModule } from './presentation/match/match.module';
import { DomainExceptionFilter } from './presentation/filters/domain-exception.filter';

@Module({
    imports: [PrismaModule, LogUploadModule, MatchModule],
    providers: [
        {
            provide: APP_FILTER,
            useClass: DomainExceptionFilter,
        },
    ],
})
export class AppModule {}
