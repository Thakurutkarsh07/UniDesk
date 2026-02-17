import { query } from "../../config/db.js";

export async function roleRoutes(app) {
  app.post("/roles", async (req) => {
    const { department_id, role_name, is_final_authority } = req.body;

    const res = await query(
      `INSERT INTO roles(department_id, role_name, is_final_authority)
       VALUES($1,$2,$3) RETURNING *`,
      [department_id, role_name, is_final_authority]
    );

    return res.rows[0];
  });

  app.post("/roles/capabilities", async (req) => {
    const { role_id, intent } = req.body;

    const res = await query(
      `INSERT INTO role_capabilities(role_id, intent)
       VALUES($1,$2) RETURNING *`,
      [role_id, intent]
    );

    return res.rows[0];
  });
}
