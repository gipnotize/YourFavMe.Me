import { Worker } from "bullmq";

import { appConfig } from "../config.js";
import { insertAuditEvent, insertSteamOffer, updateTradeStatus } from "../db.js";
import { logger } from "../logger.js";
import { queueNames, redisConnection } from "../queues.js";
import type { SteamOfferJobData } from "../types.js";

async function processSteamOfferJob(job: SteamOfferJobData): Promise<void> {
  if (appConfig.dryRun) {
    await updateTradeStatus(job.tradeId, "accepted");
    await insertSteamOffer(job.tradeId, {
      offerId: `dry-run-${job.tradeId}`,
      partnerSteamId64: appConfig.steam.ownerSteamId64,
      offerState: "accepted",
      receivedItems: [job.marketHashName],
    });
    await insertAuditEvent("trade", String(job.tradeId), "OFFER_ACCEPTED_AND_CONFIRMED", {
      mode: "dry-run",
      offerId: `dry-run-${job.tradeId}`,
    });
    logger.info({ tradeId: job.tradeId }, "Steam offer simulated in DRY_RUN mode");
    return;
  }

  await insertAuditEvent("trade", String(job.tradeId), "OFFER_FLOW_PENDING_MANUAL", {
    mode: "live",
    reason: "MVP live offer matching is not automated in this scaffold.",
  });
  logger.warn({ tradeId: job.tradeId }, "Live Steam offer handling requires manual completion in MVP scaffold");
}

export const steamWorker = new Worker<SteamOfferJobData>(
  queueNames.steam,
  async (job) => {
    await processSteamOfferJob(job.data);
  },
  {
    connection: redisConnection,
    concurrency: 1,
  },
);

steamWorker.on("failed", (job, error) => {
  logger.error({ jobId: job?.id, tradeId: job?.data.tradeId, error }, "Steam worker job failed");
});
