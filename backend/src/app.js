import Fastify from "fastify";
import { registerRoutes } from "./routes.js";
import { logger } from "./utils/logger.js";
import multipart from "@fastify/multipart";

export const buildApp = () => {
  const app = Fastify({
    logger: true,
    trustProxy: true, // required for Render / Railway
  });

  // Global request logger
  app.addHook("onRequest", async (req) => {
    logger.info(`${req.method} ${req.url}`);
  });

  // Global error handler (important for clean responses)
  app.setErrorHandler((error, req, reply) => {
    logger.error(error.message);

    reply.status(error.statusCode || 500).send({
      success: false,
      message: error.message || "Internal Server Error",
    });
  });

  app.register(multipart, {
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});
  // Register all routes
  registerRoutes(app);

  return app;
};
