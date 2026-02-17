import { verifyJWT } from "./modules/auth/auth.middleware.js";
import { success } from "./utils/response.js";

// Admin route modules
import { departmentRoutes } from "./modules/departments/departments.routes.js";
import { roleRoutes } from "./modules/roles/roles.routes.js";
import { staffRoutes } from "./modules/staff/staff.routes.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { policiesRoutes } from "./modules/policies/policies.routes.js";

// Query module (Phase 1 logic)
import { queryRoutes } from "./modules/queries/query.routes.js";

export const registerRoutes = (app) => {
  // 🔹 Public health check
  app.get("/health", async () => {
    return success({
      status: "OK",
      service: "MentorOS Backend",
    });
  });

  // 🔓 Auth routes (login/register)
  authRoutes(app);

  // 🔒 Protected routes (JWT required)
  app.register(async function (protectedRoutes) {
    protectedRoutes.addHook("preHandler", verifyJWT);

    // ---- Admin setup APIs ----
    departmentRoutes(protectedRoutes);
    roleRoutes(protectedRoutes);
    staffRoutes(protectedRoutes);

    // ---- PDF Policy Upload + RAG ----
    policiesRoutes(protectedRoutes);

    // ---- Core Query API ----
    queryRoutes(protectedRoutes);
  });
};
