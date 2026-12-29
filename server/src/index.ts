import express from "express";
import type { ErrorRequestHandler, RequestHandler } from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { timingSafeEqual } from "node:crypto";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { ZodError } from "zod";
import { createChatService, configuredAI, aiConfigFromEnv } from "./actions";
import type { AIConfig } from "./actions";
import { chatRequestSchema, exerciseRequestSchema, explainRequestSchema } from "../../shared/contracts";
import { embeddedExercise, embeddedExplanation } from "../../shared/tutor";
import { founderHtml, founderJs } from "./founder";
import { PROJECT_FILES, SNAPSHOT_DATE } from "./projectSnapshot";

export interface AppOptions {
  env?: NodeJS.ProcessEnv; ai?: AIConfig; fetchImpl?: typeof fetch; staticDir?: string;
  chatLimit?: number; founderLimit?: number;
}
export function createApp(options: AppOptions = {}) {
  const env = options.env ?? process.env;
  const ai = options.ai ?? aiConfigFromEnv(env);
  const chat = createChatService({ config: ai, fetchImpl: options.fetchImpl });
  const startedAt = new Date().toISOString();
  const app = express();
  app.disable("x-powered-by");
  // Do not trust arbitrary X-Forwarded-For; IP spoofing must not bypass limits.
  // A founder may configure an exact proxy hop count for their deployment.
  if (env.TRUST_PROXY_HOPS && /^\d$/.test(env.TRUST_PROXY_HOPS)) app.set("trust proxy", Number(env.TRUST_PROXY_HOPS));
  app.use(helmet({
    frameguard: false, // Managed previews are embedded; never X-Frame-Options.
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "blob:"], fontSrc: ["'self'", "data:"],
        connectSrc: ["'self'"], mediaSrc: ["'self'", "blob:"], objectSrc: ["'none'"],
        baseUri: ["'self'"], formAction: ["'self'"],
        // No frame-ancestors directive, compatible with managed iframe preview.
      },
    },
    crossOriginEmbedderPolicy: false,
  }));
  app.use("/api", (_req, res, next) => { res.setHeader("Cache-Control", "no-store"); next(); });
  app.use(express.json({ limit: "24kb", strict: true }));
  const limitMessage = { ok: false, error: "Trop de demandes. Fais une petite pause ; la bibliothèque locale reste accessible." };
  const chatLimiter = rateLimit({ windowMs: 60_000, limit: options.chatLimit ?? 20,
    standardHeaders: "draft-7", legacyHeaders: false, message: limitMessage });
  const founderLimiter = rateLimit({ windowMs: 60_000, limit: options.founderLimit ?? 10,
    standardHeaders: "draft-7", legacyHeaders: false, message: limitMessage });
  const founderAuth: RequestHandler = (req, res, next) => {
    const expected = env.FOUNDER_TOKEN ?? "";
    if (!expected) { res.status(503).json({ ok: false, error: "Accès fondateur non configuré sur ce serveur." }); return; }
    const header = req.get("Authorization") ?? "";
    const provided = header.startsWith("Bearer ") ? header.slice(7) : "";
    const a = Buffer.from(provided); const b = Buffer.from(expected);
    if (!provided || a.length !== b.length || !timingSafeEqual(a, b)) {
      res.status(401).json({ ok: false, error: "Jeton fondateur requis ou invalide." }); return;
    }
    next();
  };
  const status = () => ({
    ok: true, service: "Prize2Pride", ai: configuredAI(ai) ? "hosted-configured-with-embedded-fallback" : "embedded",
    progress: "browser-local-authoritative", sync: { enabled: false, durable: false },
  });
  const report = () => ({ ...status(), startedAt, generatedAt: new Date().toISOString(),
    studentRecordsOnServer: 0, studentMetrics: null,
    note: "Aucun stockage ni synchronisation de progression côté serveur. Importe une sauvegarde avec consentement dans le tableau local. Les clés et jetons ne sont jamais retournés.",
  });
  app.get("/api/health", (_req, res) => { res.json({ ok: true, service: "Prize2Pride" }); });
  app.get("/api/status", (_req, res) => { res.json(status()); });
  app.post("/api/chat", chatLimiter, async (req, res, next) => {
    try {
      const args = chatRequestSchema.parse(req.body);
      // No transcript/progress retention, student auth, or request-body logging.
      res.json(await chat(args));
    } catch (error) { next(error); }
  });
  app.post("/api/exercise", chatLimiter, (req, res, next) => {
    try { res.json(embeddedExercise(exerciseRequestSchema.parse(req.body))); } catch (error) { next(error); }
  });
  app.post("/api/explain", chatLimiter, (req, res, next) => {
    try { res.json(embeddedExplanation(explainRequestSchema.parse(req.body))); } catch (error) { next(error); }
  });
  app.get("/api/founder/report", founderLimiter, founderAuth, (_req, res) => { res.json(report()); });
  app.get("/api/founder/report.csv", founderLimiter, founderAuth, (_req, res) => {
    const r = report();
    const csv = ["metric,value", `generatedAt,${r.generatedAt}`, `startedAt,${r.startedAt}`,
      `ai,${r.ai}`, "progress,browser-local-authoritative", "syncEnabled,false", "durableSync,false",
      "studentRecordsOnServer,0", "studentMetrics,unavailable-no-sync"].join("\r\n");
    res.setHeader("Content-Disposition", 'attachment; filename="prize2pride-serveur.csv"');
    res.type("text/csv").send(csv);
  });
  app.get("/api/founder/package", founderLimiter, founderAuth, (_req, res) => {
    if (!PROJECT_FILES.length || String(SNAPSHOT_DATE) === "stub") {
      res.status(503).json({ ok: false, files: [], snapshotDate: "", error: "Snapshot de code pas encore généré. Utilise le dépôt ou l’archive de livraison." });
      return;
    }
    res.json({ ok: true, files: PROJECT_FILES, snapshotDate: SNAPSHOT_DATE, error: null });
  });
  app.get("/founder", (_req, res) => { res.setHeader("Cache-Control", "no-store"); res.type("html").send(founderHtml); });
  app.get("/founder.js", (_req, res) => { res.setHeader("Cache-Control", "no-store"); res.type("application/javascript").send(founderJs); });
  app.use("/api", (_req, res) => { res.status(404).json({ ok: false, error: "Route API inconnue. Aucune synchronisation de progression n’est configurée." }); });
  const staticDir = resolve(options.staticDir ?? resolve(process.cwd(), "dist"));
  if (existsSync(resolve(staticDir, "index.html"))) {
    app.use(express.static(staticDir, { dotfiles: "deny", index: false }));
    app.get("*", (_req, res) => { res.sendFile(resolve(staticDir, "index.html")); });
  }
  const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
    if (error instanceof ZodError) {
      res.status(400).json({ ok: false, error: "Demande invalide : vérifie les champs et leur longueur.",
        issues: error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })).slice(0, 10) });
      return;
    }
    const known = error as { type?: string; status?: number };
    if (known?.type === "entity.too.large") { res.status(413).json({ ok: false, error: "Demande trop volumineuse (24 Ko maximum)." }); return; }
    if (known?.type === "entity.parse.failed") { res.status(400).json({ ok: false, error: "JSON invalide." }); return; }
    // Never echo upstream errors, keys, request content, or founder tokens.
    res.status(500).json({ ok: false, error: "Service indisponible. La bibliothèque intégrée reste accessible." });
  };
  app.use(errorHandler);
  return app;
}
export function startServer(env: NodeJS.ProcessEnv = process.env) {
  const fallbackPort = env.NODE_ENV === "production" ? 3000 : 3001;
  const port = env.PORT ? Number(env.PORT) : fallbackPort;
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT must be an integer between 1 and 65535");
  return createApp({ env }).listen(port, "0.0.0.0", () => {
    console.info(`Prize2Pride REST listening on ${port}; progress stays browser-local; durable sync disabled.`);
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) startServer();
