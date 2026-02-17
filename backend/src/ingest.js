import fs from "fs";
import pdf from "pdf-parse";
import { query } from "../config/db.js";

export const ingestPolicyPDF = async (filePath, policy_id) => {
  const buffer = fs.readFileSync(filePath);
  const data = await pdf(buffer);

  const chunks = data.text.match(/(.|[\r\n]){1,500}/g);

  for (const chunk of chunks) {
    await query(
      "INSERT INTO policy_chunks(policy_id, content) VALUES($1,$2)",
      [policy_id, chunk]
    );
  }

  return { chunks: chunks.length };
};
