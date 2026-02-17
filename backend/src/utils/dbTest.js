import "dotenv/config";
import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  family: 4, // 🔥 FORCE IPv4
});

(async () => {
  try {
    const res = await pool.query("select now()");
    console.log("Connected at:", res.rows[0].now);
    await pool.end();
  } catch (err) {
    console.error("DB error:", err);
  }
})();
