<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Tales for Nights — project notes

Tales for Nights is a storytelling web app (Next.js App Router, Turbopack in dev) with sections for Tales, RAWs, Charms, and Lyrics, plus an admin dashboard. Current code is centered on the Tales flow and JWT-based auth.

## Preferred commands

Use npm. The repo has `package-lock.json`.

- Install: `npm install`
- Dev: `npm run dev` → `http://localhost:3000`
- Build: `npm run build`
- Start: `npm start`
- Lint: `npm run lint`

## Required environment variables

Defined in `next.config.ts` and used by `app/lib/mongodb.ts` / `app/lib/jwt.ts`:

- `MONGODB_URI`
- `JWT_SECRET`

Both are expected in `.env.local`. The app is not fully runnable locally without a real MongoDB URI; `JWT_SECRET` has a hardcoded fallback in `app/lib/jwt.ts` (`'your-secret-key'`), which is a known smell.

## Stack and structure worth knowing

- Next.js 16, TypeScript strict, `@/*` alias mapped to `./`
- Styling: Tailwind CSS v4 with PostCSS + `@tailwindcss/typography`; `tailwind.config.js` still uses the older `purge: []` placeholder
- UI: Material UI (MUI) components/icons/system alongside custom styled components
- Animations: Framer Motion
- State/data: Redux Toolkit (currently only an auth slice in `app/store`) and TanStack Query v5 with devtools
- Rich text: Tiptap with many extensions, including `mui-tiptap`
- Backend/data: custom Next.js API routes + Mongoose/MongoDB; model caching in `app/lib/mongodb.ts`
- Auth: JWT helpers in `app/lib/jwt.ts`, token persisted in `localStorage`, Redux rehydrated via `/api/auth/me`
- Root layout provider order in `app/layout.tsx`: Redux → TanStack Query → Theme → Auth
- Admin route protection (`proxy.ts`) is structured but currently commented out
- Vercel Speed Insights is used in the root layout

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
