import express from 'express';
import { catalogRouter } from './routes/catalog';
import { loadoutsRouter } from './routes/loadouts';
import { battleRouter } from './routes/battles';
import { errorHandler, notFoundHandler } from './errors';
import { dbCheck } from './db'

export interface AppDeps {
    checkDb: () => Promise<void>;
}

export function createApp(deps: AppDeps = { checkDb: dbCheck() }) {
    const app = express();
    app.disable('x-powered-by');
    app.use(express.json({ limit: '10kb' })); // capping body size

    app.get('/health', (_req, res) => {
        res.json({ status: 'ok' });
    });

    app.get('/health/ready', async (_req, res) => {
        try {
            await deps.checkDb();
            res.json({ status: 'ready' });
        } catch {
            res.status(503).json({ status: 'unavailable' }); // never respond with why there is errors
        }
    });


    app.use('/api', catalogRouter)
    app.use('/api', loadoutsRouter)
    app.use('/api', battleRouter)

    app.use(notFoundHandler)
    app.use(errorHandler) // will always be registered last

    return app;
}