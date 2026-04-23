import dotenv from "dotenv";
import { bool, cleanEnv, num, str } from "envalid";

dotenv.config();

export const env = cleanEnv(process.env, {
  NODE_ENV: str({ default: "development" }),
  LOG_LEVEL: str({ default: "info" }),
  DATABASE_URL: str(),
  REDIS_URL: str(),
  STEAM_USERNAME: str(),
  STEAM_PASSWORD: str(),
  STEAM_SHARED_SECRET: str(),
  STEAM_IDENTITY_SECRET: str(),
  STEAM_API_KEY: str(),
  OWNER_STEAM_ID64: str(),
  TELEGRAM_BOT_TOKEN: str({ default: "" }),
  TELEGRAM_CHAT_ID: str({ default: "" }),
  MIN_ROI_PERCENT: num({ default: 7 }),
  MIN_DAILY_VOLUME: num({ default: 10 }),
  MAX_BUDGET_PER_TRADE: num({ default: 50 }),
  DRY_RUN: bool({ default: true }),
});

export const appConfig = {
  nodeEnv: env.NODE_ENV,
  logLevel: env.LOG_LEVEL,
  databaseUrl: env.DATABASE_URL,
  redisUrl: env.REDIS_URL,
  steam: {
    username: env.STEAM_USERNAME,
    password: env.STEAM_PASSWORD,
    sharedSecret: env.STEAM_SHARED_SECRET,
    identitySecret: env.STEAM_IDENTITY_SECRET,
    apiKey: env.STEAM_API_KEY,
    ownerSteamId64: env.OWNER_STEAM_ID64,
  },
  telegram: {
    token: env.TELEGRAM_BOT_TOKEN,
    chatId: env.TELEGRAM_CHAT_ID,
  },
  trading: {
    minRoiPercent: env.MIN_ROI_PERCENT,
    minDailyVolume: env.MIN_DAILY_VOLUME,
    maxBudgetPerTrade: env.MAX_BUDGET_PER_TRADE,
    steamFeeRate: 0.13,
    scanIntervalMs: 30_000,
  },
  dryRun: env.DRY_RUN,
} as const;
