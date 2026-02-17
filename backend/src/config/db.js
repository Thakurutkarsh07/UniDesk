import "dotenv/config";
import pkg from "pg";
const { Pool } = pkg;

let pool;

export const connectDB = async () => {
  try {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL not set");
    }

    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }, // Supabase
      family: 4, // Windows-safe IPv4
      max: 10,
      idleTimeoutMillis: 30000,
    });

    const res = await pool.query("SELECT NOW()");
    console.log("✅ Database connected at:", res.rows[0].now);

    // Graceful shutdown
    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);

  } catch (err) {
    console.error("❌ Database connection error:", err.message);
    process.exit(1);
  }
};

const shutdown = async () => {
  console.log("🛑 Closing DB connections...");
  await pool.end();
  process.exit(0);
};

export const query = (text, params) => {
  if (!pool) {
    throw new Error("DB not initialized. Call connectDB() first.");
  }
  return pool.query(text, params);
};
