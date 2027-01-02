import dotenv from "dotenv";
import express, { type Request, type Response } from "express";
import taskRoute from './routes/tasks.routes';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT);

app.use(express.json());
app.use('/api/v1/tasks', taskRoute);

app.get("/health", (_req: Request, res: Response) => {
  const resObj = {
    status: "ok",
    uptime: process.uptime(),
    timeStamp: new Date().toISOString(),
  };

  res.status(200).json(resObj);
});

app.get("/info", (_req: Request, res: Response) => {
  const resObj = {
    name: "Backend Learning API",
    environment: process.env.NODE_ENV || "development",
    nodeVersion: process.version,
    message: "Having fun learning backend",
  };

  res.status(200).json(resObj);
});

const server = app.listen(PORT, () => {
  console.log(`Server running on PORT: ${PORT}`);
});

const shutdown = (signal: string) => {
  console.log(`\n${signal} received! Closing HTTP server...`);

  server.close(() => {
    console.log('Closing HTTP server gracefully!')
    process.exit(0);
  })

  setTimeout(() => {
    console.error('Forced shutdown after timeout.');
    process.exit(1)
  }, 10_000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));