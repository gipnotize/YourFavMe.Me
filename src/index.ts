import { appConfig } from "./config.js";
import { closeDb, initDb } from "./db.js";
import { logger } from "./logger.js";
import { closeQueues } from "./queues.js";
import { executionWorker } from "./workers/executionWorker.js";
import { enqueueScanTick, scanWorker } from "./workers/scanWorker.js";
import { steamWorker } from "./workers/steamWorker.js";

async function bootstrap(): Promise<void> {
  logger.info(
    {
      dryRun: appConfig.dryRun,
      minRoiPercent: appConfig.trading.minRoiPercent,
      minDailyVolume: appConfig.trading.minDailyVolume,
      maxBudgetPerTrade: appConfig.trading.maxBudgetPerTrade,
    },
    "Starting Steam trade bot MVP",
  );

  await initDb();

  scanWorker.on("failed", (job, error) => {
    logger.error({ jobId: job?.id, error }, "Scan worker failed");
  });
  executionWorker.on("failed", (job, error) => {
    logger.error({ jobId: job?.id, error }, "Execution worker failed");
  });
  steamWorker.on("failed", (job, error) => {
    logger.error({ jobId: job?.id, error }, "Steam worker failed");
  });

  await enqueueScanTick("bootstrap");
  const interval = setInterval(async () => {
    try {
      await enqueueScanTick("schedule");
    } catch (error) {
      logger.error({ error }, "Failed to enqueue scheduled scan");
    }
  }, appConfig.trading.scanIntervalMs);

  const shutdown = async (signal: string): Promise<void> => {
    logger.info({ signal }, "Graceful shutdown started");
    clearInterval(interval);
    await closeQueues();
    await closeDb();
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

bootstrap().catch(async (error) => {
  logger.fatal({ error }, "Fatal bootstrap error");
  await closeQueues();
  await closeDb();
  process.exit(1);
});
