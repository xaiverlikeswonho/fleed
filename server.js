import express from "express";
import session from "express-session";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "dotenv/config";
import { Client } from "@xhayper/discord-rpc";

const {
  DISCORD_CLIENT_ID,
  DISCORD_CLIENT_SECRET,
  DISCORD_REDIRECT_URI,
  SESSION_SECRET,
  PORT = 3000,
} = process.env;

const OAUTH_REDIRECT_URI =
  DISCORD_REDIRECT_URI ||
  (process.env.RENDER_EXTERNAL_URL
    ? `${process.env.RENDER_EXTERNAL_URL.replace(/\/$/, "")}/auth/callback`
    : "http://localhost:3000/auth/callback");

if (!DISCORD_CLIENT_ID || !DISCORD_CLIENT_SECRET || !SESSION_SECRET) {
  console.error(
    "Missing DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET or SESSION_SECRET.\n" +
      "Copy .env.example to .env and fill it in."
  );
  process.exit(1);
}

const here = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(here, "data", "presets.json");
const mobileTickets = new Map();
const oauthStates = new Map();

const app = express();
const appOrigins = new Set([
  "capacitor://localhost",
  "http://localhost",
  "https://localhost",
]);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && appOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.setHeader("Vary", "Origin");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
app.use(express.json({ limit: "16kb" }));
app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "none",
      secure: Boolean(process.env.RENDER_EXTERNAL_URL || process.env.NODE_ENV === "production"),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  })
);
app.use(express.static(path.join(here, "public")));

/* ---------- Auth ---------- */

app.get("/auth/login", (req, res) => {
  const state = crypto.randomBytes(16).toString("hex");
  oauthStates.set(state, {
    mode: req.query.client === "app" ? "app" : "web",
    expires: Date.now() + 10 * 60 * 1000,
  });
  const url = new URL("https://discord.com/oauth2/authorize");
  url.search = new URLSearchParams({
    client_id: DISCORD_CLIENT_ID,
    redirect_uri: OAUTH_REDIRECT_URI,
    response_type: "code",
    scope: "identify",
    state,
  }).toString();
  res.redirect(url.toString());
});

app.get("/auth/callback", async (req, res) => {
  const { code, state, error } = req.query;
  const stateRecord = typeof state === "string" ? oauthStates.get(state) : null;
  oauthStates.delete(state);
  if (error || !code || !stateRecord || stateRecord.expires < Date.now()) {
    return res.status(400).send("Sign-in failed. Go back and try again.");
  }
  const oauthMode = stateRecord.mode;

  try {
    const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: DISCORD_CLIENT_ID,
        client_secret: DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code",
        code: String(code),
        redirect_uri: OAUTH_REDIRECT_URI,
      }),
    });
    if (!tokenRes.ok) throw new Error(`Token exchange failed: ${tokenRes.status}`);
    const { access_token } = await tokenRes.json();

    const userRes = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    if (!userRes.ok) throw new Error(`User lookup failed: ${userRes.status}`);
    const user = await userRes.json();

    const sessionUser = {
      id: user.id,
      username: user.global_name ?? user.username,
    };
    if (oauthMode === "app") {
      const ticket = crypto.randomBytes(32).toString("hex");
      mobileTickets.set(ticket, { user: sessionUser, expires: Date.now() + 2 * 60 * 1000 });
      return res.redirect(`com.xaiverlikeswonho.fleed://auth/callback?ticket=${ticket}`);
    }
    req.session.user = sessionUser;
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Could not sign in with Discord. Check the server log.");
  }
});

app.post("/api/mobile/exchange", (req, res) => {
  const ticket = typeof req.body?.ticket === "string" ? req.body.ticket : "";
  const record = mobileTickets.get(ticket);
  mobileTickets.delete(ticket);
  if (!record || record.expires < Date.now()) {
    return res.status(401).json({ error: "Mobile login expired. Please try again." });
  }
  req.session.user = record.user;
  res.json({ ok: true });
});

app.get("/auth/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/"));
});

const requireUser = (req, res, next) =>
  req.session.user ? next() : res.status(401).json({ error: "Sign in first." });

app.get("/api/config", (_req, res) => {
  res.json({ clientId: DISCORD_CLIENT_ID });
});

app.get("/api/me", (req, res) => {
  res.json(req.session.user ?? null);
});

/* ---------- Preset storage (one JSON file, serialized writes) ---------- */

const str = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

function sanitize(input = {}) {
  const buttons = (Array.isArray(input.buttons) ? input.buttons : [])
    .slice(0, 2)
    .map((b) => ({ label: str(b?.label, 32), url: str(b?.url, 512) }))
    .filter((b) => b.label && /^https:\/\/\S+$/.test(b.url));

  return {
    name: str(input.name, 40) || "Untitled",
    details: str(input.details, 128),
    state: str(input.state, 128),
    largeImageKey: str(input.largeImageKey, 64),
    largeImageText: str(input.largeImageText, 128),
    smallImageKey: str(input.smallImageKey, 64),
    smallImageText: str(input.smallImageText, 128),
    showElapsed: Boolean(input.showElapsed),
    buttons,
  };
}

async function readStore() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, "utf8"));
  } catch {
    return {};
  }
}

let writeQueue = Promise.resolve();
function updateStore(mutate) {
  const run = writeQueue.then(async () => {
    const store = await readStore();
    const result = mutate(store);
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(store, null, 2));
    return result;
  });
  writeQueue = run.catch(() => {});
  return run;
}

app.get("/api/presets", requireUser, async (req, res) => {
  const store = await readStore();
  res.json(store[req.session.user.id] ?? []);
});

app.post("/api/presets", requireUser, async (req, res) => {
  const preset = { id: crypto.randomUUID(), ...sanitize(req.body) };
  await updateStore((store) => {
    (store[req.session.user.id] ??= []).push(preset);
  });
  res.status(201).json(preset);
});

app.put("/api/presets/:id", requireUser, async (req, res) => {
  const updated = await updateStore((store) => {
    const list = store[req.session.user.id] ?? [];
    const index = list.findIndex((p) => p.id === req.params.id);
    if (index === -1) return null;
    list[index] = { id: req.params.id, ...sanitize(req.body) };
    return list[index];
  });
  if (!updated) return res.status(404).json({ error: "Preset not found." });
  res.json(updated);
});

app.delete("/api/presets/:id", requireUser, async (req, res) => {
  const removed = await updateStore((store) => {
    const list = store[req.session.user.id] ?? [];
    const next = list.filter((p) => p.id !== req.params.id);
    if (next.length === list.length) return false;
    store[req.session.user.id] = next;
    return true;
  });
  if (!removed) return res.status(404).json({ error: "Preset not found." });
  res.status(204).end();
});

/* ---------- Rich Presence bridge (talks to the local Discord app) ---------- */

let rpc = null;

async function ensureRpc() {
  if (rpc) return rpc;
  const client = new Client({ clientId: DISCORD_CLIENT_ID });
  try {
    await client.login();
  } catch {
    throw new Error("Discord desktop app is not running or not reachable.");
  }
  client.on("disconnected", () => {
    if (rpc === client) rpc = null;
  });
  rpc = client;
  return rpc;
}

function toActivity(p) {
  const activity = {};
  if (p.details) activity.details = p.details;
  if (p.state) activity.state = p.state;
  if (p.largeImageKey) {
    activity.largeImageKey = p.largeImageKey;
    if (p.largeImageText) activity.largeImageText = p.largeImageText;
  }
  if (p.smallImageKey) {
    activity.smallImageKey = p.smallImageKey;
    if (p.smallImageText) activity.smallImageText = p.smallImageText;
  }
  if (p.showElapsed) activity.startTimestamp = Date.now();
  if (p.buttons.length) {
    activity.buttons = p.buttons.map((b) => ({ label: b.label, url: b.url }));
  }
  return activity;
}

app.post("/api/presence", requireUser, async (req, res) => {
  const preset = sanitize(req.body);
  try {
    const client = await ensureRpc();
    await client.user.setActivity(toActivity(preset));
    res.json({ ok: true });
  } catch (err) {
    res.status(503).json({ error: err.message });
  }
});

app.post("/api/presence/clear", requireUser, async (_req, res) => {
  try {
    const client = await ensureRpc();
    await client.user.clearActivity();
    res.json({ ok: true });
  } catch (err) {
    res.status(503).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Presence Desk running at http://localhost:${PORT}`);
});
