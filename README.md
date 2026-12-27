# Presence Desk

A small Express app for saving Discord Rich Presence presets and applying them through the local Discord desktop client.

## Setup

1. Create a Discord application in the [Discord Developer Portal](https://discord.com/developers/applications).
2. Copy `.env.example` to `.env`.
3. Set `DISCORD_CLIENT_ID` to the application's **Application ID** and `DISCORD_CLIENT_SECRET` to its **Client Secret**.
4. Add the configured `DISCORD_REDIRECT_URI` under **OAuth2 → Redirects** in the Discord application.
5. Install and run:

```bash
npm install
npm start
```

Open `http://localhost:3000` and sign in with Discord. The Discord desktop app must be running to apply Rich Presence.

## Android APK

The Android project is generated with Capacitor. The APK is built automatically by GitHub Actions on every push to `main`; download it from the workflow run's **Artifacts** section.

The APK is a client and needs a deployed HTTPS copy of this Node server. Before building, edit `public/config.js` and set:

```js
window.PRESENCE_API_URL = "https://your-backend.example.com";
```

The backend must use a matching public redirect URI, for example:

```env
DISCORD_REDIRECT_URI=https://your-backend.example.com/auth/callback
```

Add that exact URL under Discord Developer Portal → **OAuth2 → Redirects**. Never commit `.env`; it contains private credentials.
