import jwt from "jsonwebtoken";

export const authRoutes = (app) => {
  app.post("/auth/login", async (req, reply) => {
    const { email, password } = req.body;

    if (email === "admin@example.com" && password === "admin123") {
      const token = jwt.sign(
        { sub: "1", email, role: "admin" },
        "mysecret",
        { algorithm: "HS256", expiresIn: "1h" }
      );
      return reply.send({ accessToken: token });
    }

    return reply.code(401).send({ error: "Invalid credentials" });
  });
};
