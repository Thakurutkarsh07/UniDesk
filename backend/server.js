import { buildApp } from "./src/app.js";
import { connectDB } from "./src/config/db.js";
import { env } from "./src/config/env.js";

const start = async () => {
  await connectDB();

  const app = buildApp();

  await app.listen({
    port: env.PORT,
    host: "0.0.0.0"
  });

  console.log(`🚀 MentorOS backend running on ${env.PORT}`);
};

start();
