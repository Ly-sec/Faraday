import {createBot} from "./bot/createBot.js";
import {logger} from "./core/logger.js";

async function main(): Promise<void> {
  const bot = createBot();
  await bot.connect();
}

main().catch((error: unknown) => {
  logger.error("fatal.startup", {
    error: error instanceof Error ? error.message : String(error)
  });
  process.exitCode = 1;
});
