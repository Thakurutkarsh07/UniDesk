import fs from "fs";
import * as pdf from "pdf-parse";      // pdf-parse CommonJS module
import axios from "axios";
import { query } from "../config/db.js"; // use query directly

const OLLAMA_EMBED_URL = "http://localhost:11434/api/embeddings";
const EMBEDDING_MODEL = "nomic-embed-text";

export const ingestPDF = async (filePath, policyId) => {
  try {
    // 1️⃣ Read PDF
    const buffer = fs.readFileSync(filePath);
    const parsed = await pdf.default(buffer); // ✅ use default

    const text = parsed.text.replace(/\n+/g, " ").trim();

    // 2️⃣ Chunk text safely (max 800 chars per chunk)
    const chunks = text.match(/(.|[\r\n]){1,800}/g) || [];
    console.log(`📄 Ingesting ${chunks.length} chunks`);

    // 3️⃣ Process each chunk
    for (const chunk of chunks) {
      try {
        // Generate embedding via Ollama
        const { data } = await axios.post(OLLAMA_EMBED_URL, {
          model: EMBEDDING_MODEL,
          prompt: chunk,
        });

        if (!data.embedding) {
          console.error("❌ No embedding returned for chunk");
          continue;
        }

        // 4️⃣ Store in DB
        await query(
          `
          INSERT INTO policy_chunks (policy_id, content, embedding)
          VALUES ($1, $2, $3)
          `,
          [policyId, chunk, data.embedding]
        );
      } catch (err) {
        console.error("❌ Chunk ingestion failed:", err.message);
      }
    }

    console.log("✅ PDF ingested successfully");
  } catch (err) {
    console.error("❌ Failed to ingest PDF:", err.message);
  }
};
