import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { readFileSync } from 'fs';
import { join } from 'path';
import { setupTestApp, teardownTestApp, cleanDatabase } from './setup/e2e-setup';

describe('Match Flow (e2e)', () => {
    let app: INestApplication<App>;
    const logFixture = readFileSync(
        join(__dirname, 'fixtures', 'test-log.txt'),
        'utf-8',
    );

    beforeAll(async () => {
        const result = await setupTestApp();
        app = result.app as INestApplication<App>;
    });

    afterAll(async () => {
        await teardownTestApp();
    });

    beforeEach(async () => {
        await cleanDatabase();
    });

    describe('POST /api/logs/upload', () => {
        it('should return 201 and matchCount on valid upload', async () => {
            const response = await request(app.getHttpServer())
                .post('/api/logs/upload')
                .attach('file', Buffer.from(logFixture), 'log.txt')
                .expect(201);

            expect(response.body.statusCode).toBe(201);
            expect(response.body.data.matchCount).toBe(3);
            expect(response.body.data.matches).toHaveLength(3);
        });

        it('should return 400 when no file is uploaded', async () => {
            await request(app.getHttpServer())
                .post('/api/logs/upload')
                .expect(400);
        });
    });

    describe('GET /api/matches', () => {
        it('should return 200 with empty list when no matches exist', async () => {
            const response = await request(app.getHttpServer())
                .get('/api/matches')
                .expect(200);

            expect(response.body.statusCode).toBe(200);
            expect(response.body.data).toEqual([]);
            expect(response.body.meta).toEqual({ total: 0, page: 1, limit: 10, totalPages: 0 });
        });

        it('should return 200 with 3 matches after upload', async () => {
            await request(app.getHttpServer())
                .post('/api/logs/upload')
                .attach('file', Buffer.from(logFixture), 'log.txt');

            const response = await request(app.getHttpServer())
                .get('/api/matches')
                .expect(200);

            expect(response.body.statusCode).toBe(200);
            expect(response.body.data).toHaveLength(3);
            expect(response.body.meta).toEqual({ total: 3, page: 1, limit: 10, totalPages: 1 });
        });

        it('should paginate results with page and limit query params', async () => {
            await request(app.getHttpServer())
                .post('/api/logs/upload')
                .attach('file', Buffer.from(logFixture), 'log.txt');

            const response = await request(app.getHttpServer())
                .get('/api/matches?page=1&limit=2')
                .expect(200);

            expect(response.body.statusCode).toBe(200);
            expect(response.body.data).toHaveLength(2);
            expect(response.body.meta).toEqual({ total: 3, page: 1, limit: 2, totalPages: 2 });

            const page2 = await request(app.getHttpServer())
                .get('/api/matches?page=2&limit=2')
                .expect(200);

            expect(page2.body.data).toHaveLength(1);
            expect(page2.body.meta).toEqual({ total: 3, page: 2, limit: 2, totalPages: 2 });
        });
    });

    describe('GET /api/matches/:id', () => {
        it('should return 200 with match details including ranking and killEvents', async () => {
            await request(app.getHttpServer())
                .post('/api/logs/upload')
                .attach('file', Buffer.from(logFixture), 'log.txt');

            const listResponse = await request(app.getHttpServer())
                .get('/api/matches');

            const matchId = listResponse.body.data[0].id;

            const response = await request(app.getHttpServer())
                .get(`/api/matches/${matchId}`)
                .expect(200);

            expect(response.body.statusCode).toBe(200);
            expect(response.body.data.externalId).toBeDefined();
            expect(response.body.data.ranking).toBeDefined();
            expect(response.body.data.ranking.length).toBeGreaterThan(0);
            expect(response.body.data.killEvents).toBeDefined();
            expect(response.body.data.killEvents.length).toBeGreaterThan(0);
        });

        it('should return 404 for non-existent match id', async () => {
            const fakeId = '00000000-0000-0000-0000-000000000000';

            const response = await request(app.getHttpServer())
                .get(`/api/matches/${fakeId}`)
                .expect(404);

            expect(response.body.statusCode).toBe(404);
            expect(response.body.error).toBe('MatchNotFoundError');
        });
    });

    describe('GET /api/matches/:id/ranking', () => {
        it('should return 200 with ranking sorted by kills', async () => {
            await request(app.getHttpServer())
                .post('/api/logs/upload')
                .attach('file', Buffer.from(logFixture), 'log.txt');

            const listResponse = await request(app.getHttpServer())
                .get('/api/matches');

            const matchId = listResponse.body.data[0].id;

            const response = await request(app.getHttpServer())
                .get(`/api/matches/${matchId}/ranking`)
                .expect(200);

            expect(response.body.statusCode).toBe(200);
            expect(response.body.data.ranking).toBeDefined();
            expect(response.body.data.ranking.length).toBeGreaterThan(0);
            expect(response.body.data.ranking[0].position).toBe(1);

            const kills = response.body.data.ranking.map(
                (r: { kills: number }) => r.kills,
            );
            const sorted = [...kills].sort((a: number, b: number) => b - a);
            expect(kills).toEqual(sorted);
        });

        it('should return 404 for non-existent match id', async () => {
            const fakeId = '00000000-0000-0000-0000-000000000000';

            const response = await request(app.getHttpServer())
                .get(`/api/matches/${fakeId}/ranking`)
                .expect(404);

            expect(response.body.statusCode).toBe(404);
            expect(response.body.error).toBe('MatchNotFoundError');
        });
    });

    describe('GET /api/matches/ranking/global', () => {
        it('should return 200 with global ranking after upload', async () => {
            await request(app.getHttpServer())
                .post('/api/logs/upload')
                .attach('file', Buffer.from(logFixture), 'log.txt');

            const response = await request(app.getHttpServer())
                .get('/api/matches/ranking/global')
                .expect(200);

            expect(response.body.statusCode).toBe(200);
            expect(response.body.data.ranking).toBeDefined();
            expect(response.body.data.ranking.length).toBeGreaterThan(0);
            expect(response.body.data.ranking[0].position).toBe(1);
            expect(response.body.data.ranking[0].totalKills).toBeDefined();
            expect(response.body.data.ranking[0].totalDeaths).toBeDefined();
            expect(response.body.data.ranking[0].matchesPlayed).toBeDefined();

            const kills = response.body.data.ranking.map(
                (r: { totalKills: number }) => r.totalKills,
            );
            const sorted = [...kills].sort((a: number, b: number) => b - a);
            expect(kills).toEqual(sorted);
        });

        it('should return 200 with empty ranking when no matches exist', async () => {
            const response = await request(app.getHttpServer())
                .get('/api/matches/ranking/global')
                .expect(200);

            expect(response.body.statusCode).toBe(200);
            expect(response.body.data.ranking).toEqual([]);
        });
    });
});
