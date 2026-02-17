import { query } from "../../config/db.js";

export const routeQuery = async (intent) => {
  const staff = await query(
    `SELECT s.name, s.email, r.role_name
     FROM role_capabilities rc
     JOIN roles r ON rc.role_id = r.id
     JOIN staff s ON s.role_id = r.id
     WHERE rc.intent=$1 AND s.active=true
     LIMIT 1`,
    [intent]
  );

  if (staff.rows.length > 0) {
    return {
      type: "STAFF",
      contact: staff.rows[0],
    };
  }

  const authority = await query(
    `SELECT s.name, s.email
     FROM roles r
     JOIN staff s ON s.role_id = r.id
     WHERE r.is_final_authority=true
     LIMIT 1`
  );

  return {
    type: "AUTHORITY",
    contact: authority.rows[0],
  };
};
