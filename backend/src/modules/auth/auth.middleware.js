import jwt from "jsonwebtoken";
import jwksClient from "jwks-rsa";

const client = jwksClient({
  jwksUri: `${process.env.SUPABASE_URL}/auth/v1/.well-known/jwks.json`,
});

const getKey = (header, callback) => {
  client.getSigningKey(header.kid, function (err, key) {
    const signingKey = key.getPublicKey();
    callback(null, signingKey);
  });
};

export const verifyJWT = async (req, reply) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return reply.code(401).send({ error: "Missing token" });
    }

    const token = authHeader.split(" ")[1];

    // Use a local secret key
    const decoded = jwt.verify(token, "mysecret"); 

    req.user = {
      id: decoded.sub,
      email: decoded.email,
      role: decoded.role || "student",
    };
  } catch (err) {
    return reply.code(401).send({ error: "Invalid or expired token" });
  }
};