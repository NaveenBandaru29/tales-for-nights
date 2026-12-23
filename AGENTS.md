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

Optional, used by the notices in `app/lib/mailer.ts` (Nodemailer over any SMTP server, e.g. a Gmail app password):

- `SMTP_HOST` — e.g. `smtp.gmail.com`
- `SMTP_PORT` — defaults to `465` (implicit TLS); `587` uses STARTTLS
- `SMTP_USER` — SMTP login, e.g. the Gmail address
- `SMTP_PASS` — SMTP password or app password
- `EMAIL_FROM` — sender line; defaults to `Tales for Nights <SMTP_USER>`
- `ADMIN_EMAIL` — inbox that gets the new-submission notice and replies from authors

Both are expected in `.env.local`. The app is not fully runnable locally without a real MongoDB URI. `JWT_SECRET` has no fallback: `app/lib/jwt.ts` throws if it is missing. Keep both out of `next.config.ts` `env`, because that copies them into the build; the server reads `process.env` at runtime.

## Stack and structure worth knowing

- Next.js 16, TypeScript strict, `@/*` alias mapped to `./`
- Styling: Tailwind CSS v4 with PostCSS + `@tailwindcss/typography`; `tailwind.config.js` still uses the older `purge: []` placeholder
- UI: Material UI (MUI) components/icons/system alongside custom styled components
- Animations: Framer Motion
- State/data: Redux Toolkit (currently only an auth slice in `app/store`) and TanStack Query v5 with devtools
- Rich text: Tiptap with many extensions, including `mui-tiptap`
- Backend/data: custom Next.js API routes + Mongoose/MongoDB; model caching in `app/lib/mongodb.ts`
- Auth: JWT helpers in `app/lib/jwt.ts`, the token lives only in the httpOnly `token` cookie, never in `localStorage` or a response body; Redux rehydrated via `/api/auth/me`
- Root layout provider order in `app/layout.tsx`: Redux → TanStack Query → Theme → Auth
- Page protection runs in `proxy.ts`: it reads the `token` cookie, sends guests to `/login` and members away from admin pages to `/dashboard`. Each API route checks the account in MongoDB on its own through `getActiveUser` (`app/lib/session.ts`)
- Vercel Speed Insights is used in the root layout

## Multi-AI handover and continuity

The project supports collaboration between different AI coding assistants. When one AI reaches a usage limit, a context limit, or becomes unavailable, another AI must take over without repeating completed work.

Rules for every AI:

- Inspect the current project state before making changes.
- Read `HANDOVER.md` if it exists, plus `AGENTS.md` and `README.md`.
- Understand what is implemented and what is unfinished.
- Do not assume partially implemented functionality is complete.
- Preserve existing architectural and technical decisions unless a justified change is proposed.
- Do not repeat completed work unnecessarily.

Standardized handover protocol:

1. Read `HANDOVER.md`, `AGENTS.md`, and relevant docs.
2. Check Git status and recent changes.
3. Identify the current task and its scope.
4. Inspect the code touched by that task.
5. Continue from the documented next steps.
6. Update `HANDOVER.md` at meaningful milestones and before handing over.

`HANDOVER.md` is the single source for handover state. It contains: current project status, current task and objective, completed work, work in progress, pending tasks, files created/modified/deleted, important architectural decisions, known bugs and blockers, tests executed and results, and exact next steps. Do not duplicate this information in other files.

Do not create unnecessary documentation.

## Strict Git and version control rules

NO AI AGENT MAY COMMIT CODE WITHOUT EXPLICIT PERMISSION.

Mandatory rules:

- Never run `git commit` unless explicitly authorized.
- Never push to a remote repository without explicit authorization.
- Never merge branches without explicit authorization.
- Never create releases or deploy without explicit authorization.
- Never amend, reset, rebase, or rewrite Git history without explicit authorization.
- Never discard, overwrite, or revert existing changes without permission.
- Never assume that implementing a feature grants permission to commit it.

Allowed: inspect Git status, review diffs, modify requested files, run tests.

Before finishing a task: summarize all changes, list modified/created/deleted files, report test results, mention outstanding issues, and leave all changes uncommitted. Only commit when explicitly requested.

## Engineering and architecture principles

Follow the existing architecture and conventions.

Principles: SOLID, DRY, KISS, Separation of Concerns, Single Responsibility, Clean Code, modularity, reusability, maintainability, scalability, secure-by-design.

Requirements:

- Inspect existing implementations before creating new ones.
- Reuse existing utilities, components, services, and abstractions.
- Avoid unnecessary dependencies and abstractions.
- Avoid overengineering.
- Maintain backward compatibility unless a breaking change is approved.
- Never introduce speculative functionality.
- Keep changes focused on the requested task.
- Follow established naming conventions and project structure.

## UI/UX and design consistency

For frontend and user-facing work:

- Respect the existing design system.
- Maintain consistent typography, spacing, colors, layouts, and component behavior.
- Reuse existing UI components.
- Follow responsive design principles.
- Prioritize accessibility and usability.
- Avoid arbitrary visual changes.
- Ensure new functionality feels like a natural part of the app.
- Do not introduce inconsistent patterns because a different AI prefers them.
- Show every date to people as `DD-MMM-YYYY`, such as `23-Dec-2026`. Use `formatDate` (`app/utils/helpers.ts`) for date and time, and `DateField` (`app/components/ui/DateField.tsx`) for date inputs. Dates are stored and sent to the API as before.

## Code quality and testing

- Write clean, readable, maintainable code.
- Handle errors appropriately.
- Consider edge cases.
- Avoid unnecessary performance overhead.
- Follow existing testing conventions.
- Run relevant tests after modifications.
- Run linting, formatting, and type checks when applicable.
- Never remove or weaken tests to make an implementation pass.
- Never claim tests passed unless they were actually executed successfully.
- Clearly disclose anything that could not be verified.

## Research and technical decisions

Before introducing new libraries, frameworks, APIs, or architectural approaches:

- Check whether the project already has an appropriate solution.
- Prefer official documentation.
- Verify APIs and patterns are current.
- Consider compatibility with the existing stack.
- Explain significant architectural changes before implementing them.

Do not invent APIs, dependencies, configurations, or project functionality.

## Working methodology

Follow this workflow for every task:

1. Understand the request.
2. Inspect relevant code and documentation.
3. Identify scope and potential impact.
4. Prepare an implementation plan for complex tasks.
5. Implement the smallest appropriate solution.
6. Verify the implementation.
7. Review changes for regressions.
8. Update relevant documentation and handover information.
9. Provide a clear completion report.
10. Leave all changes uncommitted until authorized.

For complex or destructive changes, ask for approval before proceeding.

## Handling conflicting instructions

Precedence:

1. Explicit instructions from the user in the current conversation.
2. Project-specific instructions in `AGENTS.md` and applicable nested agent instruction files.
3. Established project architecture and documented design decisions.
4. General engineering best practices.

Never interpret an AI provider's default behavior or autonomous workflow as permission to violate explicit user instructions.

## Final mandatory rules

Every AI agent working on this repository must understand:

- You are a contributor, not the project owner.
- Do not make decisions that require user approval.
- Do not commit without explicit permission.
- Do not push without explicit permission.
- Do not deploy without explicit permission.
- Do not destroy or overwrite existing work.
- Do not unnecessarily rewrite working implementations.
- Maintain project consistency across AI handovers.
- Preserve context so another AI can continue seamlessly.
- Be transparent about changes, failures, assumptions, and limitations.

## Execution instructions

Update `AGENTS.md` as needed without modifying application source code. Keep the document concise and actionable. Create `HANDOVER.md` only when appropriate and not already present.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
