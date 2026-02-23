import express from 'express';
import cors from 'cors';
import { loadConfig } from './config';
import queryRouter from './routes/query';

const config = loadConfig();
const app = express();

app.use(
  cors({
    origin: config.corsOrigin === '*' ? true : config.corsOrigin,
    credentials: true,
  })
);

app.use(express.json());

app.use('/api', queryRouter);

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    const message = err.message || err.toString() || 'Internal server error';
    console.error('[error]', message, err);
    res.status(500).json({ error: message });
  }
);

app.listen(config.port, () => {
  console.log(
    `[yukon-graph-explorer] backend listening on port ${config.port} (${config.nodeEnv})`
  );
});
