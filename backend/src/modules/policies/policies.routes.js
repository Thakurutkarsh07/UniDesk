import fs from "fs";
import path from "path";
import { ingestPDF } from "../../rag/injest.js";
import { query } from "../../config/db.js";  // ✅ import query directly

export async function policiesRoutes(app) {
  app.post("/policies/upload", async (req, reply) => {  
    const file = await req.file();

    if (!file) {
      return reply.code(400).send({ error: "No file uploaded" });
    }

    if (file.mimetype !== "application/pdf") {
      return reply.code(400).send({ error: "Only PDF allowed" });
    }

    const uploadDir = path.join(process.cwd(), "uploads");
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

    const filePath = path.join(uploadDir, file.filename);

    // save pdf
    await new Promise((resolve, reject) => {
      const stream = fs.createWriteStream(filePath);
      file.file.pipe(stream);
      file.file.on("end", resolve);
      file.file.on("error", reject);
    });

    // create policy record
    const policyRes = await query(
      `INSERT INTO policies (title) VALUES ($1) RETURNING id`,
      [file.filename]
    );

    const policyId = policyRes.rows[0].id;

    // ingest for RAG
    await ingestPDF(filePath, policyId);

    return reply.send({
      message: "✅ Policy uploaded & indexed",
      policyId,
    });
  });
}
