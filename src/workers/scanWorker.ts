import { Worker } from "bullmq";

import { appConfig } from "../config.js";
import { insertOpportunity, savePriceSnapshot, upsertItem } from "../db.js";
import { logger } from "../logger.js";
import { executionQueue, opportunityQueue, queueNames, redisConnection } from "../queues.js";
import { scanMockMarkets } from "../services/priceScanner.js";
import { evaluateOpportunity } from "../services/riskGuard.js";
import type { ExecutionJobData, ScanJobData } from "../types.js";

export const scanWorker = new Worker<ScanJobData>(
  queueNames.scan,
  async () => {
    logger.info("Starting market scan cycle");
    const candidates = await scanMockMarkets();
    let accepted = 0;

    for (const candidate of candidates) {
      const itemId = await upsertItem(candidate.marketHashName, candidate.appid);
      await savePriceSnapshot(itemId, {
        source: "aim",
        price: candidate.aimPrice,
        currency: candidate.currency,
        volume24h: candidate.volume24h,
      });
      await savePriceSnapshot(itemId, {
        source: "steam",
        price: candidate.steamPrice,
        currency: candidate.currency,
        volume24h: candidate.volume24h,
      });

      const result = evaluateOpportunity(candidate);
      const opportunityId = await insertOpportunity(itemId, {
        aimPrice: candidate.aimPrice,
        steamExpectedSell: candidate.steamPrice,
        steamFee: appConfig.trading.steamFeeRate,
        expectedProfit: result.expectedProfit,
        expectedRoi: result.expectedRoi,
        status: result.accepted ? "approved" : "rejected",
      });

      if (result.accepted) {
        accepted += 1;
        const payload: ExecutionJobData = {
          opportunityId,
          itemId,
          marketHashName: candidate.marketHashName,
          aimPrice: candidate.aimPrice,
          expectedSteamPrice: candidate.steamPrice,
        };
        await executionQueue.add("execute-opportunity", payload, {
          attempts: 3,
          removeOnComplete: true,
          backoff: { type: "exponential", delay: 1_000 },
        });
      }
    }

    logger.info({ total: candidates.length, accepted }, "Finished market scan cycle");
  },
  { connection: redisConnection, concurrency: 1 },
);

export async function enqueueScanTick(trigger: "bootstrap" | "schedule"): Promise<void> {
  await opportunityQueue.add(
    "scan",
    { trigger },
    {
      removeOnComplete: true,
      removeOnFail: 50,
      jobId: `${trigger}-${Date.now()}`,
    },
  );
}
