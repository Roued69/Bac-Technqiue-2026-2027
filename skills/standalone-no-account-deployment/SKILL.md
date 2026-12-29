---
name: standalone-no-account-deployment
description: Deploy standalone outside Muse: student opens one link/file in Tunisia, no account prompt, offline-first, founder dashboard.
---

# Standalone No-Account Deployment
Replace Muse-specific parts: @hatch/space-sdk local archive, space.json, client/build.mjs, Muse AI/media calls, Muse DB, generated projectSnapshot. Standard stack (Vite/Next.js + small backend + Postgres/SQLite), document replacements.
Student: one link or standalone HTML file on WhatsApp/Messenger, opens straight into learning, no sign-up/sign-in/waitlist. Offline exercises/courses/tests, local progress, sync when online. Mobile-first, modest phone/connection.
Teacher photos: place/regenerate client/src/assets/prizer.webp, prizie.webp, prizer-face.webp, prizie-face.webp.
Founder dashboard founder-only: progress, scores, weak chapters, radar priorities, reports. Secrets in env vars, .env.example, rate-limit AI endpoints.
