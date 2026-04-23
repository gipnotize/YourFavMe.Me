import { Telegraf } from "telegraf";

import { appConfig } from "../config.js";
import { logger } from "../logger.js";

let bot: Telegraf | null = null;

if (appConfig.telegram.token && appConfig.telegram.chatId) {
  bot = new Telegraf(appConfig.telegram.token);
}

export async function notify(message: string): Promise<void> {
  if (!bot || !appConfig.telegram.chatId) {
    logger.debug({ message }, "Telegram notifier disabled");
    return;
  }

  try {
    await bot.telegram.sendMessage(appConfig.telegram.chatId, message);
  } catch (error) {
    logger.error({ error, message }, "Failed to send Telegram notification");
  }
}
