import { query as dbQuery } from "../../config/db.js";
import { detectIntent } from "./intentDetector.js";
import { routeQuery } from "../routing/decisionEngine.js";
import { retrieveContext } from "../../rag/retrieve.js";
import { askOllama } from "../../services/ollama.js";

export async function queryRoutes(app) {
  app.post("/query", async (req) => {
    const userQuery = req.body.query;

    if (!userQuery) {
      return { error: "Query is required" };
    }

    // 1️⃣ Detect intent
    const intent = detectIntent(userQuery);

    // 2️⃣ Retrieve policy context using RAG
    const context = await retrieveContext(userQuery);

    // 3️⃣ If policy found → AI answer
    if (context && context.length > 50) {
      const answer = await askOllama({
        prompt: userQuery,
        context,
      });

      await dbQuery(
        `INSERT INTO queries_log(user_id, query, intent, resolved_by)
         VALUES ($1, $2, $3, 'AI')`,
        [req.user.id, userQuery, intent]
      );

      return {
        resolvedBy: "AI",
        intent,
        answer,
      };
    }

    // 4️⃣ No policy → route to staff / authority
    const route = await routeQuery(intent);

    await dbQuery(
      `INSERT INTO queries_log(user_id, query, intent, resolved_by)
       VALUES ($1, $2, $3, $4)`,
      [req.user.id, userQuery, intent, route.type]
    );

    return {
      resolvedBy: route.type,
      intent,
      route,
    };
  });
}
