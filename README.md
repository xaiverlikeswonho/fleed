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

Never commit `.env`; it contains private credentials.
