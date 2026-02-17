import { query } from "../../config/db.js";

export async function staffRoutes(app) {
  app.post("/staff", async (req) => {
    const { name, email, role_id } = req.body;

    const res = await query(
      `INSERT INTO staff(name,email,role_id)
       VALUES($1,$2,$3) RETURNING *`,
      [name, email, role_id]
    );

    return res.rows[0];
  });
}
