import express from "express";
import { validateGenerateRequest } from "./validation.mjs";

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 20;

function createRateLimiter({ now = Date.now, limit = MAX_REQUESTS_PER_WINDOW } = {}) {
  const buckets = new Map();

  return function rateLimit(req, res, next) {
    const uid = req.user?.uid;
    if (!uid) return res.status(401).json({ error: "Authentication required." });

    const current = now();
    if (buckets.size > 5000) {
      for (const [key, value] of buckets) {
        if (current - value.startedAt >= WINDOW_MS) buckets.delete(key);
      }
    }
    const bucket = buckets.get(uid);
    if (!bucket || current - bucket.startedAt >= WINDOW_MS) {
      buckets.set(uid, { startedAt: current, count: 1 });
      return next();
    }

    if (bucket.count >= limit) {
      res.set("Retry-After", String(Math.ceil((WINDOW_MS - (current - bucket.startedAt)) / 1000)));
      return res.status(429).json({ error: "Request rate limit exceeded." });
    }

    bucket.count += 1;
    return next();
  };
}

export function createApp({ verifyIdToken, generateContent, readiness, logger = console, now = Date.now }) {
  if (typeof verifyIdToken !== "function" || typeof generateContent !== "function") {
    throw new TypeError("Gateway requires token verification and AI generation adapters.");
  }

  const app = express();
  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Referrer-Policy", "no-referrer");
    res.set("Cache-Control", "no-store");
    res.set("X-Frame-Options", "DENY");
    next();
  });
  app.use(express.json({ limit: "32kb", strict: true }));

  const allowedOrigins = new Set(
    (process.env.NEOXZ_ALLOWED_ORIGINS || "").split(",").map((value) => value.trim()).filter(Boolean)
  );

  app.use((req, res, next) => {
    const origin = req.get("origin");
    if (origin && allowedOrigins.has(origin)) {
      res.set("Access-Control-Allow-Origin", origin);
      res.set("Vary", "Origin");
      res.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
      res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    } else if (origin) {
      return res.status(403).json({ error: "Origin is not allowed." });
    }
    if (req.method === "OPTIONS") return res.sendStatus(204);
    return next();
  });

  app.get("/health/live", (_req, res) => res.status(200).json({ status: "live" }));
  app.get("/health/ready", (_req, res) => {
    const result = readiness();
    return res.status(result.ready ? 200 : 503).json({
      status: result.ready ? "ready" : "not_ready",
      checks: result.checks
    });
  });

  const authenticate = async (req, res, next) => {
    const header = req.get("authorization") || "";
    const match = /^Bearer\s+(.+)$/i.exec(header);
    if (!match) return res.status(401).json({ error: "Bearer token required." });

    try {
      req.user = await verifyIdToken(match[1], true);
      if (!req.user?.uid) return res.status(401).json({ error: "Invalid identity token." });
      return next();
    } catch {
      return res.status(401).json({ error: "Invalid or expired identity token." });
    }
  };

  app.post("/v1/ai/generate", authenticate, createRateLimiter({ now }), async (req, res) => {
    const validation = validateGenerateRequest(req.body);
    if (!validation.ok) return res.status(400).json({ error: validation.error });

    try {
      const text = await generateContent(validation.value.prompt);
      if (typeof text !== "string" || text.length === 0) {
        return res.status(502).json({ error: "AI provider returned an empty response." });
      }
      return res.status(200).json({ text });
    } catch (error) {
      logger.error("AI generation request failed", {
        uid: req.user.uid,
        errorName: error instanceof Error ? error.name : "UnknownError"
      });
      return res.status(502).json({ error: "AI provider request failed." });
    }
  });

  app.use((error, _req, res, _next) => {
    if (error?.type === "entity.too.large") {
      return res.status(413).json({ error: "Request body is too large." });
    }
    if (error instanceof SyntaxError && "body" in error) {
      return res.status(400).json({ error: "Malformed JSON request body." });
    }
    logger.error("Unhandled gateway error", {
      errorName: error instanceof Error ? error.name : "UnknownError"
    });
    return res.status(500).json({ error: "Internal server error." });
  });

  return app;
}
