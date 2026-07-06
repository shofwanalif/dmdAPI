import { app } from "./app";
import { logger } from "./config/logger";

const port = process.env.APP_PORT;

app.listen(port, () => {
  logger.info(`Server is running on port ${port}`);
});
