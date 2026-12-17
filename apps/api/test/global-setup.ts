import pg from 'pg';
import { TEST_DATABASE_URL } from './test-db';

// Runs once before any test. If the database is down, fail with a message that says how to fix it.
export default async function setup() {
  const client = new pg.Client({ connectionString: TEST_DATABASE_URL, connectionTimeoutMillis: 2000 });
  try {
    await client.connect();
    await client.query('SELECT 1');
  } catch (err) {
    const safeUrl = TEST_DATABASE_URL.replace(/:[^:@/]+@/, ':****@'); // never print the password
    const e = err as NodeJS.ErrnoException;
    const reason = e.message || e.code || String(err);
    throw new Error(
      `Cannot reach the test database at ${safeUrl}.\nMake sure PostgreSQL is running and the warband_test database exists (see the README).\n(${reason})`,
    );
  } finally {
    await client.end().catch(() => {});
  }
}