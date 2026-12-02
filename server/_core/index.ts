import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { ensureMusicTables, getMusicProfile, saveMusicProfile } from "../musicDb";

async function startServer() {
  if (process.env.MUSIC_DATABASE_URL) {
    try {
      await ensureMusicTables();
      console.log("[Music DB] External music database is ready");
    } catch (error) {
      console.error("[Music DB] Startup check failed:", error);
    }
  }
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  app.get("/api/music/:handle", async (req, res) => {
    try {
      const row = await getMusicProfile(req.params.handle);
      if (!row) return res.status(404).json({ music: null });
      return res.json({ music: row });
    } catch (error) {
      console.error("[Music API] Failed to read music profile:", error);
      return res.status(503).json({ music: null, error: "music_database_unavailable" });
    }
  });
  app.put("/api/music/:handle", async (req, res) => {
    try {
      const handle = String(req.params.handle || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80);
      if (!handle) return res.status(400).json({ error: "invalid_handle" });
      const music = await saveMusicProfile(handle, {
        provider: typeof req.body?.provider === "string" ? req.body.provider.slice(0, 32) : "manual",
        title: typeof req.body?.title === "string" ? req.body.title.slice(0, 255) : "",
        artist: typeof req.body?.artist === "string" ? req.body.artist.slice(0, 255) : "",
        coverUrl: typeof req.body?.coverUrl === "string" ? req.body.coverUrl.slice(0, 2048) : "",
        sourceUrl: typeof req.body?.sourceUrl === "string" ? req.body.sourceUrl.slice(0, 2048) : "",
        isPlaying: req.body?.isPlaying !== false,
      });
      if (!music) return res.status(503).json({ error: "music_database_unavailable" });
      return res.json({ music });
    } catch (error) {
      console.error("[Music API] Failed to save music profile:", error);
      return res.status(503).json({ error: "music_database_unavailable" });
    }
  });
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
