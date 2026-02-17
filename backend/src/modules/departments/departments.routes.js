import { query } from "../../config/db.js";

export async function departmentRoutes(app) {
  app.post("/departments", async (req) => {
    const { name, description } = req.body;

    const res = await query(
      "INSERT INTO departments(name, description) VALUES($1,$2) RETURNING *",
      [name, description]
    );

    return res.rows[0];
  });
}
