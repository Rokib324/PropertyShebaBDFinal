import mongoose from "mongoose";

/**
 * Strip accidental quotes, whitespace, or leading "MONGODB_URI=" prefixes.
 */
export function normalizeMongoUri(rawUri) {
  if (typeof rawUri !== "string") return "";

  let clean = rawUri.trim();
  if (clean.startsWith("MONGODB_URI=")) {
    clean = clean.slice("MONGODB_URI=".length).trim();
  }
  if (
    (clean.startsWith('"') && clean.endsWith('"')) ||
    (clean.startsWith("'") && clean.endsWith("'"))
  ) {
    clean = clean.slice(1, -1).trim();
  }
  return clean;
}

/**
 * Classify common MongoDB / Mongoose connection errors for diagnostics.
 */
export function classifyMongoError(error) {
  const message = error?.message || "Unknown database error";
  const lower = message.toLowerCase();

  if (lower.includes("mongodb_uri") && lower.includes("not set")) {
    return {
      code: "MISSING_MONGODB_URI",
      message,
      hint: "Set MONGODB_URI in your .env or hosting environment variables.",
    };
  }

  if (lower.includes("invalid scheme") || lower.includes("invalid connection string")) {
    return {
      code: "INVALID_MONGODB_URI",
      message,
      hint: "Ensure MONGODB_URI starts with mongodb:// or mongodb+srv:// without extra quotes.",
    };
  }

  if (
    lower.includes("authentication failed") ||
    lower.includes("bad auth") ||
    error?.code === 18 ||
    error?.code === 8000
  ) {
    return {
      code: "AUTH_FAILED",
      message,
      hint: "Verify the database username and password in MONGODB_URI (URL-encode special characters).",
    };
  }

  if (
    error?.name === "MongooseServerSelectionError" ||
    lower.includes("querysrv") ||
    lower.includes("etimedout") ||
    lower.includes("econnrefused") ||
    lower.includes("server selection")
  ) {
    return {
      code: "NETWORK_OR_IP_WHITELIST",
      message,
      hint: "Check MongoDB Atlas Network Access (IP Whitelist) and DNS/internet connectivity.",
    };
  }

  return {
    code: String(error?.code || error?.name || "DB_ERROR"),
    message,
    hint: "Verify MONGODB_URI and MongoDB cluster availability.",
  };
}

const globalForMongoose = globalThis;
if (!globalForMongoose._mongooseConnectionCache) {
  globalForMongoose._mongooseConnectionCache = { conn: null, promise: null };
}

export default async function connectDB() {
  const cache = globalForMongoose._mongooseConnectionCache;

  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  const uri = normalizeMongoUri(process.env.MONGODB_URI);
  if (!uri) {
    throw new Error("MONGODB_URI is not set in environment variables.");
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 10000,
      })
      .then((mongooseInstance) => mongooseInstance)
      .catch((err) => {
        cache.promise = null;
        throw err;
      });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}
