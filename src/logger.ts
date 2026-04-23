import pino from "pino";
import { appConfig } from "./config.js";

export const logger = pino({
  name: "steam-trade-bot",
  level: appConfig.logLevel,
  transport:
    appConfig.nodeEnv === "development"
      ? {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:standard",
            singleLine: true,
          },
        }
      : undefined,
});
