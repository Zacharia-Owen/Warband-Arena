import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { createPool, dbCheck, pool } from '../src/db';

afterAll(async () => {
    await pool.end();
});

describe('GET /health/ready', () => {
    it('returns 200 when the database answers', async () => {
        const res = await request(createApp()).get('/health/ready');
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ status: 'ready' });
    });

    it('returns 503 when the database check fails, without leaking the reason', async () => {
        const app = createApp({
            checkDb: async () => {
                throw new Error('password authentication failed for user "warband"');
            },
        });
        const res = await request(app).get('/health/ready');
        expect(res.status).toBe(503);
        expect(res.body).toEqual({ status: 'unavailable' });
        expect(JSON.stringify(res.body)).not.toContain('password');
    });
})

describe('database connection', () => {
    it('uses the test database, never the development one', async () => {
        const { rows } = await pool.query('SELECT current_database() AS db');
        expect(rows[0].db).toBe('warband_test');
    });

    it('the real check fails against an unreachable database', async () => {
        const dead = createPool('postgres://warband:warband@localhost:1/warband');
        await expect(dbCheck(dead)()).rejects.toThrow();
        await dead.end();
    });
});