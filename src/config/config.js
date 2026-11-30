import { config } from "dotenv";

config();

const requiredVariables = [
  "PORT",
  "NODE_ENV",
  "MONGO_URL",
  "JWT_SECRET",
  "JWT_EXPIRES_IN"
];

for (const variable of requiredVariables) {
  if (!process.env[variable]?.trim()) {
    throw new Error(
      `Falta la variable de entorno requerida: ${variable}`
    );
  }
}

const port = Number(process.env.PORT);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error(
    "PORT debe ser un número entero entre 1 y 65535"
  );
}

const nodeEnv = process.env.NODE_ENV.trim();

if (!["development", "test", "production"].includes(nodeEnv)) {
  throw new Error(
    "NODE_ENV debe ser development, test o production"
  );
}

const jwtSecret = process.env.JWT_SECRET.trim();

if (Buffer.byteLength(jwtSecret, "utf8") < 32) {
  throw new Error(
    "JWT_SECRET debe tener al menos 32 bytes"
  );
}

const jwtExpiresIn = process.env.JWT_EXPIRES_IN.trim();

if (!/^[1-9]\d*(s|m|h|d)$/.test(jwtExpiresIn)) {
  throw new Error(
    "JWT_EXPIRES_IN debe indicar una duración positiva, como 30s, 15m, 1h o 1d"
  );
}

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim() || "";
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || "";
const googleCallbackUrl = process.env.GOOGLE_CALLBACK_URL?.trim() || "";

const googleEnabled = Boolean(googleClientId || googleClientSecret);

if (googleEnabled) {
  if (!googleClientId || !googleClientSecret || !googleCallbackUrl) {
    throw new Error(
      "Para habilitar Google, completá GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET y GOOGLE_CALLBACK_URL"
    );
  }

  let callbackUrl;

  try {
    callbackUrl = new URL(googleCallbackUrl);
  } catch {
    throw new Error(
      "GOOGLE_CALLBACK_URL debe ser una URL válida"
    );
  }

  if (
    !["http:", "https:"].includes(callbackUrl.protocol) ||
    callbackUrl.username ||
    callbackUrl.password ||
    callbackUrl.search ||
    callbackUrl.hash
  ) {
    throw new Error(
      "GOOGLE_CALLBACK_URL debe usar HTTP o HTTPS y no incluir credenciales, query params ni fragmentos"
    );
  }

  if (nodeEnv === "production" && callbackUrl.protocol !== "https:") {
    throw new Error(
      "GOOGLE_CALLBACK_URL debe utilizar HTTPS en producción"
    );
  }
}

export const env = {
  PORT: port,
  NODE_ENV: nodeEnv,
  MONGO_URL: process.env.MONGO_URL.trim(),
  JWT_SECRET: jwtSecret,
  JWT_EXPIRES_IN: jwtExpiresIn,
  GOOGLE_ENABLED: googleEnabled,
  GOOGLE_CLIENT_ID: googleClientId,
  GOOGLE_CLIENT_SECRET: googleClientSecret,
  GOOGLE_CALLBACK_URL: googleCallbackUrl
};