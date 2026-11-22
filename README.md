# POINT! — Telegram Mini App starter

A first front-end prototype for a Ukrainian marketplace inside Telegram.

## Included in this starter

- Dark premium POINT! visual identity
- Ukrainian, Russian and English interface switcher
- Search by listing title/city
- Category filters
- Listing detail sheet
- Favorites (client-side demo state)
- Create-listing form (client-side demo state)
- Telegram Mini Apps SDK bootstrap (`ready`, `expand`, theme colors)
- Responsive mobile-first layout

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. For testing inside Telegram, the app must be deployed to an HTTPS URL and connected to the bot as its Main Mini App or menu button.

## Important: prototype limitations

This is a front-end prototype, not a production marketplace yet.

- Listings and favorites are in browser memory only.
- The create-listing form does not upload photos or save to a server.
- Seller messaging, user accounts, payments, moderation and commission are not connected.
- Telegram `initData` is not authenticated by a backend in this starter.
- Do not trust `initDataUnsafe` for identity or permissions.
- Do not place the BotFather token in this frontend project.

## Next implementation steps

1. Deploy the frontend to HTTPS.
2. Configure the bot's Mini App URL through BotFather.
3. Build a backend API and PostgreSQL schema.
4. Validate Telegram `initData` on the backend.
5. Add image upload/storage, listings CRUD, favorites and seller profiles.
6. Add reporting/moderation and secure messaging.
7. Integrate a supported payment provider only after legal, tax and marketplace flow review.

## Bot setup

In `@BotFather`, configure the bot's menu button or Main Mini App URL after deploying the app. The bot token must be stored as a server-side secret, never in this React app.
