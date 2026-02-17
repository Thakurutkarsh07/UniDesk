import jwt from "jsonwebtoken";

const token = jwt.sign(
  { sub: "1", email: "admin@example.com", role: "admin" },
  "mysecret", // local secret
  { algorithm: "HS256", expiresIn: "1h" }
);

console.log(token);
