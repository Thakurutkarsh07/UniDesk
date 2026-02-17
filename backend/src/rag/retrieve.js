import axios from "axios";
import { connectDB } from "../config/db.js";
import { query } from "../config/db.js";
const OLLAMA_EMBEDDING_URL = "http://localhost:11434/api/embeddings";
const EMBEDDING_MODEL = "nomic-embed-text"; // best for RAG (recommended by Ollama)

export const retrieveContext = async (question, limit = 3) => {
  const db = connectDB();

  // 1️⃣ Create embedding using Ollama (local)
  const embeddingResponse = await axios.post(OLLAMA_EMBEDDING_URL, {
    model: EMBEDDING_MODEL,
    prompt: question,
  });

  const queryEmbedding = embeddingResponse.data.embedding;

  // 2️⃣ Vector similarity search (pgvector)
  const result = await query(
    `
    SELECT content
    FROM policy_chunks
    ORDER BY embedding <-> $1
    LIMIT $2
    `,
    [queryEmbedding, limit]
  );

  // 3️⃣ Combine chunks into context
  return result.rows.map((r) => r.content).join("\n");
};
