# Campus Notification Platform

A notification platform that fetches and ranks campus notifications by priority.

## Structure

```
RA2311026010514/
├── logging_middleware/       # Shared logging package
├── notification_app_be/      # Stage 1 – Priority scoring algorithm
├── notification_app_fe/      # Stage 2 – Next.js frontend
├── Notification_System_Design.md
└── screenshots/              # Output screenshots
```

## Stage 1 – Priority Inbox Algorithm

```bash
cd notification_app_be
cp .env.example .env
npm install
node index.js
```

## Stage 2 – Frontend App

```bash
cd notification_app_fe
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000
