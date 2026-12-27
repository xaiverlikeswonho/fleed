const $ = (sel) => document.querySelector(sel);
const form = $("#form");
const els = form.elements;
const API_BASE = String(window.PRESENCE_API_URL || "").replace(/\/$/, "");

function apiUrl(path) {
  return `${API_BASE}${path}`;
}

const TEXT_FIELDS = [
  "name", "details", "state",
  "largeImageKey", "largeImageText",
  "smallImageKey", "smallImageText",
];

let presets = [];
let currentId = null;
let clientId = null;
let startedAt = null;

/* ---------- Form <-> data ---------- */

function readForm() {
  const p = {};
  for (const f of TEXT_FIELDS) p[f] = els[f].value.trim();
  p.showElapsed = els.showElapsed.checked;
  p.buttons = [1, 2]
    .map((i) => ({
      label: els[`btn${i}Label`].value.trim(),
      url: els[`btn${i}Url`].value.trim(),
    }))
    .filter((b) => b.label || b.url);
  return p;
}

function fillForm(p = {}) {
  for (const f of TEXT_FIELDS) els[f].value = p[f] ?? "";
  els.showElapsed.checked = Boolean(p.showElapsed);
  [1, 2].forEach((i) => {
    const b = p.buttons?.[i - 1] ?? {};
    els[`btn${i}Label`].value = b.label ?? "";
    els[`btn${i}Url`].value = b.url ?? "";
  });
  renderPreview();
}

/* ---------- Preview ---------- */

function imageUrl(key) {
  return `https://cdn.discordapp.com/app-assets/${clientId}/${encodeURIComponent(key)}.png`;
}

function setImage(img, key, placeholder) {
  img.hidden = !key;
  if (placeholder) placeholder.hidden = Boolean(key);
  if (!key) return;
  img.src = imageUrl(key);
  img.onerror = () => {
    img.hidden = true;
    if (placeholder) placeholder.hidden = false;
  };
}

function setText(sel, text) {
  const el = $(sel);
  el.textContent = text;
  el.hidden = !text;
}

function formatElapsed(ms) {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s} elapsed` : `${m}:${s} elapsed`;
}

function renderPreview() {
  const p = readForm();

  setImage($("#largeImg"), p.largeImageKey, $("#largePh"));
  setImage($("#smallImg"), p.smallImageKey, null);

  setText("#pvDetails", p.details);
  setText("#pvState", p.state);

  if (p.showElapsed && !startedAt) startedAt = Date.now();
  if (!p.showElapsed) startedAt = null;
  tickElapsed();

  const buttons = $("#pvButtons");
  buttons.replaceChildren(
    ...p.buttons.filter((b) => b.label).map((b) => {
      const span = document.createElement("span");
      span.textContent = b.label;
      return span;
    })
  );
  buttons.hidden = buttons.childElementCount === 0;
}

function tickElapsed() {
  const el = $("#pvElapsed");
  el.hidden = !startedAt;
  if (startedAt) el.textContent = formatElapsed(Date.now() - startedAt);
}

/* ---------- Networking ---------- */

async function api(path, opts = {}) {
  const res = await fetch(apiUrl(path), {
    method: opts.method ?? "GET",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

function setStatus(message, isError = false) {
  const el = $("#status");
  el.textContent = message;
  el.classList.toggle("error", isError);
}

async function startAppLogin(event) {
  event.preventDefault();
  const browser = window.Capacitor?.Plugins?.Browser;
  if (!browser) {
    window.location.href = apiUrl("/auth/login?client=app");
    return;
  }
  await browser.open({ url: apiUrl("/auth/login?client=app") });
}

async function handleAppUrlOpen({ url }) {
  if (!url?.startsWith("com.xaiverlikeswonho.fleed://auth/callback")) return;
  const ticket = new URL(url).searchParams.get("ticket");
  if (!ticket) return;
  try {
    await api("/api/mobile/exchange", { method: "POST", body: { ticket } });
    await window.Capacitor?.Plugins?.Browser?.close();
    window.location.reload();
  } catch (err) {
    setStatus(err.message, true);
  }
}

/* ---------- Presets ---------- */

function renderPresetList() {
  const sel = $("#presets");
  sel.replaceChildren(...presets.map((p) => new Option(p.name, p.id)));
  sel.disabled = presets.length === 0;
}

function selectPreset(id) {
  currentId = id;
  const sel = $("#presets");
  const preset = presets.find((p) => p.id === id);
  if (preset) sel.value = id;
  fillForm(preset ?? {});
  $("#delete").disabled = !preset;
}

async function refreshPresets(selectId) {
  presets = await api("/api/presets");
  renderPresetList();
  selectPreset(selectId ?? presets[0]?.id ?? null);
}

async function savePreset(event) {
  event.preventDefault();
  try {
    const body = readForm();
    const saved = currentId
      ? await api(`/api/presets/${currentId}`, { method: "PUT", body })
      : await api("/api/presets", { method: "POST", body });
    presets = await api("/api/presets");
    renderPresetList();
    selectPreset(saved.id);
    setStatus("Preset saved.");
  } catch (err) {
    setStatus(err.message, true);
  }
}

async function deletePreset() {
  if (!currentId || !confirm("Delete this preset?")) return;
  try {
    await api(`/api/presets/${currentId}`, { method: "DELETE" });
    await refreshPresets();
    setStatus("Preset deleted.");
  } catch (err) {
    setStatus(err.message, true);
  }
}

/* ---------- Discord presence ---------- */

async function applyPresence() {
  try {
    const p = readForm();
    await api("/api/presence", { method: "POST", body: p });
    startedAt = p.showElapsed ? Date.now() : null;
    tickElapsed();
    setStatus("Presence updated in Discord.");
  } catch (err) {
    setStatus(err.message, true);
  }
}

async function clearPresence() {
  try {
    await api("/api/presence/clear", { method: "POST" });
    startedAt = null;
    tickElapsed();
    setStatus("Presence cleared.");
  } catch (err) {
    setStatus(err.message, true);
  }
}

/* ---------- Boot ---------- */

async function init() {
  $("#loading").remove();
  const isCapacitorApp = Boolean(window.Capacitor) ||
    (window.location.protocol === "https:" && window.location.hostname === "localhost" && API_BASE);
  const loginLink = $("#loginLink");
  loginLink.href = apiUrl(isCapacitorApp ? "/auth/login?client=app" : "/auth/login");
  if (isCapacitorApp) {
    loginLink.addEventListener("click", startAppLogin);
    await window.Capacitor?.Plugins?.App?.addListener("appUrlOpen", handleAppUrlOpen);
  }
  $("#logoutLink").href = apiUrl("/auth/logout");
  const [config, me] = await Promise.all([api("/api/config"), api("/api/me")]);
  clientId = config.clientId;

  if (!me) {
    $("#signed-out").hidden = false;
    return;
  }

  $("#whoami").textContent = `Signed in as ${me.username}`;
  $("#account").hidden = false;
  $("#editor").hidden = false;

  presets = await api("/api/presets");
  renderPresetList();
  selectPreset(presets[0]?.id ?? null);
}

form.addEventListener("input", renderPreview);
form.addEventListener("change", renderPreview);
form.addEventListener("submit", savePreset);
$("#presets").addEventListener("change", (e) => selectPreset(e.target.value));
$("#newPreset").addEventListener("click", () => {
  currentId = null;
  $("#presets").selectedIndex = -1;
  $("#delete").disabled = true;
  fillForm({});
  setStatus("Fill in the fields, then save.");
});
$("#delete").addEventListener("click", deletePreset);
$("#apply").addEventListener("click", applyPresence);
$("#clear").addEventListener("click", clearPresence);

setInterval(tickElapsed, 1000);

init().catch((err) => setStatus(err.message, true));
