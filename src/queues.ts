import { Queue } from "bullmq";
import { Redis } from "ioredis";

import { env } from "./config.js";
import type { ExecutionJobData, ScanJobData, SteamOfferJobData } from "./types.js";

export const queueNames = {
  scan: "opportunity-scan",
  execution: "execution",
  steam: "steam-offers",
} as const;

export const redisConnection = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
});

export const opportunityQueue = new Queue<ScanJobData>(queueNames.scan, {
  connection: redisConnection,
});
export const executionQueue = new Queue<ExecutionJobData>(queueNames.execution, {
  connection: redisConnection,
});
export const steamQueue = new Queue<SteamOfferJobData>(queueNames.steam, {
  connection: redisConnection,
});

export async function closeQueues(): Promise<void> {
  await Promise.all([opportunityQueue.close(), executionQueue.close(), steamQueue.close(), redisConnection.quit()]);
}
