import crypto from "node:crypto";

const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
  modulusLength: 2048,
  publicKeyEncoding: { type: "spki", format: "pem" },
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
});

process.env["NODE_ENV"] = "test";
process.env["DATABASE_URL"] ??= "postgresql://postgres:test@localhost:5432/networth_test";
process.env["FRONTEND_URL"] ??= "http://localhost:5173";
process.env["COOKIE_SECRET"] ??= "test-only-cookie-secret-0123456789abcdef";
process.env["JWT_PRIVATE_KEY"] = privateKey;
process.env["JWT_PUBLIC_KEY"] = publicKey;
