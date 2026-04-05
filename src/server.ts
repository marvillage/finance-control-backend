import { buildApp } from "./app.js";
import { config } from "./config.js";

const start = async () => {
  const app = await buildApp({
    logger: true,
  });

  try {
    await app.listen({
      host: config.host,
      port: config.port,
    });
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

await start();

