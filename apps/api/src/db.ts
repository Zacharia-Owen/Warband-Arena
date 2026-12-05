import pg from 'pg';
import { config } from './config';

export function createPool(connectionUrl: string): pg.Pool {
    return new pg.Pool({
        connectionString: connectionUrl,
        max: 10, // 10 open connections is the max
        connectionTimeoutMillis: 2000,
    })
}

export const pool = createPool(config.databaseUrl);

export function dbCheck(p: pg.Pool = pool): () => Promise<void> {
    return async () => {
        await p.query('SELECT 1');
    };
}