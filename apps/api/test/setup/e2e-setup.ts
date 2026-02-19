import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { execSync } from 'child_process';
import { join } from 'path';
import { AppModule } from '../../src/app.module';
import { PrismaService } from '../../src/infrastructure/persistence/prisma/prisma.service';

let app: INestApplication;
let container: StartedPostgreSqlContainer;
let prismaService: PrismaService;

export async function setupTestApp() {
    container = await new PostgreSqlContainer('postgres:16-alpine').start();

    const databaseUrl = container.getConnectionUri();
    process.env.DATABASE_URL = databaseUrl;

    execSync('npx prisma migrate deploy', {
        cwd: join(__dirname, '..', '..'),
        env: { ...process.env, DATABASE_URL: databaseUrl },
    });

    const moduleRef = await Test.createTestingModule({
        imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();

    prismaService = app.get(PrismaService);

    return { app, container };
}

export async function teardownTestApp() {
    await app?.close();
    await container?.stop();
}

export async function cleanDatabase() {
    await prismaService.killEvent.deleteMany();
    await prismaService.match.deleteMany();
}
