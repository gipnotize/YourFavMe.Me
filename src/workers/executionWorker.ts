import { Worker } from "bullmq";

import { appConfig } from "../config.js";
import { createTrade, insertAuditEvent, updateTradeStatus } from "../db.js";
import { logger } from "../logger.js";
import { queueNames, redisConnection, steamQueue } from "../queues.js";
import { notify } from "../services/notifier.js";
import type { ExecutionJobData, SteamOfferJobData } from "../types.js";

export const executionWorker = new Worker<ExecutionJobData>(
  queueNames.execution,
  async (job) => {
    const payload = job.data;

    const tradeId = await createTrade(payload.opportunityId, payload.aimPrice);
    await updateTradeStatus(tradeId, "waiting_offer");
    await insertAuditEvent("trade", String(tradeId), "BUY_PLACED_ON_AIM", {
      mode: appConfig.dryRun ? "dry-run" : "live",
      marketHashName: payload.marketHashName,
      buyPrice: payload.aimPrice,
      expectedSteamPrice: payload.expectedSteamPrice,
    });

    const steamJob: SteamOfferJobData = {
      tradeId,
      opportunityId: payload.opportunityId,
      itemId: payload.itemId,
      marketHashName: payload.marketHashName,
    };
    await steamQueue.add("process-steam-offer", steamJob, {
      attempts: 3,
      removeOnComplete: true,
      backoff: { type: "exponential", delay: 2000 },
    });

    await notify(
      `Trade #${tradeId}: buy placed (${appConfig.dryRun ? "dry-run" : "live"})\n` +
        `${payload.marketHashName}\n` +
        `Buy: $${payload.aimPrice.toFixed(2)} / Expected steam: $${payload.expectedSteamPrice.toFixed(2)}`,
    );

    logger.info(
      {
        tradeId,
        opportunityId: payload.opportunityId,
        marketHashName: payload.marketHashName,
      },
      "Execution worker moved trade to waiting_offer and queued steam stage",
    );
  },
  { connection: redisConnection, concurrency: 2 },
);
