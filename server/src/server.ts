import app from "./app";
import { connectDB } from "./config/db";
import { env } from "./config/env";
import { getErrorMessage } from "./utils/getErrorMessage";
import { logger } from "./utils/logger";

async function start(): Promise<void> {
  await connectDB(env.mongoUri); // do not accept requests until the database is ready

  app.listen(env.port, () => {
    logger.info(`Server listening on http://localhost:${env.port}`);
  });
}

start().catch((error) => {
  logger.error(`Failed to start the server: ${getErrorMessage(error)}`);
  process.exit(1);
});
