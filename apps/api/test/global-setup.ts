import pg from 'pg';
import { TEST_DATABASE_URL } from './test-db';

export default async function setup() {
    const client = new pg.Client({ connectionString: TEST_DATABASE_URL, connectionTimeoutMillis: 2000});
    try {
        await client.connect();
        await client.query('SELECT 1');
    } catch (err) {
        const safeUrl = TEST_DATABASE_URL.replace(/:[^:@/]+@/, ':****@'); // never prints the password
        throw new Error(
            `Cannot reach the test database at ${safeUrl}.\nMake sure PostgreSQL is running and the warband_test database exists (see the README).\n(${(err as Error).message})`,
        );
    }
}