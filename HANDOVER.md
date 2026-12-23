# Handover — Tales for Nights

## Current project status

Active feature: public submission flow (readers send tales/raws/charms without an account; admin reviews and approves). Work is uncommitted on branch `dev` (HEAD `c007528`). Tasks 1–12, the email notice code and the sitemap entries are done. A full-app audit ran on 13-Dec-2026: its findings, fixes and open items are in "Full audit — 13-Dec-2026" below. Open items from the feature work are listed under Pending tasks.

## Current task and objective

The next task is accounts, content ownership and a common dashboard. A plan was agreed with the user on 23-Dec-2026 and is written in "Accounts, ownership and common dashboard — plan (23-Dec-2026)" below. On 23-Dec-2026 the user answered the open questions: `/submit` is for guests only, member pieces publish at once, every signed-in user goes to `/dashboard`, and `/admin` is removed (the admin tools merge into `/dashboard`, user management moves to `/users`). Only the signup form fields need the user's yes; a proposed list is in Phase 1. No code for this task has been written yet. The earlier submission feature (timed drafts, 3-per-day send limit, Nodemailer notices) and the 13-Dec-2026 audit fixes are done.

## Completed work

- Tasks 1–4: `Submission` model; `Tale`/`Charm`/`Raw` gained `author`, `submissionId`, `status` (`published`/`draft`, default `published`), `publishAt`.
- Task 5: public `POST /api/submissions`, `SubmitForm.tsx`, `/submit` page, navbar link "Send your words".
- Task 6: admin queue list API + page, count badge on `/admin` Review queue button, drawer side panel.
- Task 7: approve/reject API + UI (publish now or draft with date), claim-then-create, revert on failure.
- Task 8: public list routes filter out drafts and future `publishAt` for non-admins.
- Task 9: `GET /api/tales/[id]`, `/api/raw/[id]`, `/api/charm/[id]` add `publicListFilter(request)` to the lookup, so a reader gets 404 for a draft or a future piece. The tale prev/next lookups use the same filter.
- Task 10: timed drafts go public after their date (`app/lib/visibility.ts`), 3-per-day rate limit, and a server-side admin guard in `proxy.ts` with the `token` cookie.
- Task 12 (audit, 13-Dec-2026): removed the server secrets from `next.config.ts` `env`; fixed the unreachable error state and the refetch flash in `TaleDetail`; made `AudioPlayer` load the 3.9 MB theme file only on the first press; removed a dead loading/error branch in `TalesList`; typed the sitemap entry and dropped three unused imports in `app/page.tsx`.
- Task 11: an admin does not see "Send your words" in the navbar (desktop and mobile), because an admin publishes straight from the dashboard. The page `/submit` stays public and still opens by URL.
- Review form uses MUI DatePicker and MUI Radio; submit buttons `size="md"`.
- Task 13 (14-Dec-2026): login rate limit. Five wrong passwords in 15 minutes from one IP or one username return 429 with `Retry-After`; a correct login clears the count. The `::before` quote bar from MUI-Tiptap is hidden in `.prose`, because the brass prose border already draws one, and readers saw two.
- Task 14 (18-Dec-2026): mail moves from Resend to Nodemailer over SMTP (`app/lib/mailer.ts`), so any SMTP server works, including a Gmail app password with no custom domain. Authors now get an email when a piece is published, accepted for a date, or rejected. The email holds the editor's note (when given) and a link to the piece. The queue note now says it goes to the author.
- Task 15 (23-Dec-2026): Graphify installed and the project knowledge graph built. CLI `graphifyy` 0.9.132 (via `uv`, Python 3.12) in `%USERPROFILE%\.local\bin`; the machine had no Python before. Code graph: 138 code files, 766 nodes, 1936 edges, 36 named communities, built from commit `c0075286` (100% EXTRACTED, no import cycles). Outputs in `graphify-out/`: `graph.json`, `GRAPH_REPORT.md`, `graph.html`, `wiki/index.md` (agent entry point) and `manifest.json` (incremental cache). Skill installed for every agent in `.agents/skills/graphify/`, `.claude/skills/graphify/` and `.codex/skills/graphify/`; `graphify codex install --project` and `graphify claude install --project` appended a `## graphify` rule section to `AGENTS.md` and `CLAUDE.md`, and added hooks in `.claude/settings.json` and `.codex/hooks.json`. Docs/media (7 docs, 6 images, `theme.mp3`) were skipped by `--code-only`: semantic extraction needs an LLM key (not set). `graphify-out/` is untracked and not committed; it can be committed to share the graph, or ignored.

## Work in progress

None in code. The plan is agreed except the signup form fields (proposed in Phase 1, waiting for the user's yes). Checked on 23-Dec-2026: the working tree has no `/users` page, no `/api/users` route, no `authorId` on content models and no `isActive` on `User` yet. The current admin can sign in and manage content at `/admin`; the merge into `/dashboard` and the user list at `/users` are part of the plan (Phases 3 and 4).

## Pending tasks

- A piece approved as "draft with a date" goes public on its own once the date arrives. `publicListFilter` no longer hides every draft: it hides `publishAt: null` pieces only when `status` is `'draft'`, and shows anything whose `publishAt` has passed.
- `POST /api/submissions` allows 3 pieces per email in any 24 hours (rolling window), with a 429 and a plain message after that.
- Admin pages are guarded on the server in `proxy.ts`: it reads the `token` cookie, checks `isAdmin` and redirects to `/` when the check fails. The login route now sets that cookie (httpOnly, 24 hours); the logout route and the Logout button clear it. A session from before this change has no cookie, so the user must log in again.
- No spam guard beyond the rate limit: no captcha and no honeypot field on `/submit`.
- The mail notices need SMTP keys and one real test send: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, `ADMIN_EMAIL`. Without the first three, each notice is skipped with a log line and the action still succeeds.
- No mail is tested with a real mailbox: there are no SMTP keys in `.env.local` yet.
- The draft hiding in detail routes is not tested against real drafts: the database has no draft pieces, and the assistant does not write data. Published pieces still return 200.
- `/submit` no longer prerender-fails: the editor is client-only. Other pages that mount `CustomEditor` on the server may still prerender-fail.

## Accounts, ownership and common dashboard — plan (23-Dec-2026)

Goal: open signup, a content owner link (`authorId`), deactivation, admin user management, and one common dashboard where every signed-in user sees their own content. Old content must not change for readers. No code written yet.

### Decisions from the user

- **Common dashboard, `/admin` removed.** All signed-in users (admin and members) go to `/dashboard`, which lists their own content. The current `/admin` page is close to that dashboard, so it is removed: admin-only tools (review queue, all-content view, users link) live in `/dashboard`. User management is at `/users` (admin only), not `/admin/users`. Old `/admin` URLs redirect to the matching `/dashboard` page so old links still work. (`/users` decided 23-Dec-2026.)
- **Ownership.** Add `authorId` to `Tale`, `Raw` and `Charm`. Old pieces with no `authorId` belong to the admin. The current admin's id is attached to all current content. New pieces made by the admin get the admin's id. Guest pieces approved from the submission queue keep their text `author` name and are attached to the admin id. Never link old content to a new account by name or email.
- **Current admin profile.** Set the current admin's display name to "Bhanu". Keep the admin's `username` and `password` unchanged so login still works (changing the login name is a separate step). New signup fields stay empty on existing users until the user agrees the signup form.
- **Deactivation: option A.** A deactivated user's content stays live for readers. The user cannot log in, edit or create. Reactivating gives access back. Their content stays owned by them. No account delete.
- **Admin lockout guards.** Block deactivating your own account. Block deactivating or demoting the last active admin.
- **No content edits in migration.** Backfill only adds fields; it must not change text, title, tags, dates, status, pin, or the author text of any piece.
- **Signup fields.** Proposed on 23-Dec-2026 (see Phase 1); waiting for the user's yes.
- **`/submit` is for guests only.** The navbar link is hidden for every signed-in user (members too, not only admin). A signed-in user who opens `/submit` by URL goes to `/dashboard`. Guests keep the page as today. (Decided 23-Dec-2026.)
- **Member pieces publish at once.** No review for member pieces; the server sets `status: 'published'` and `publishAt: null`, same as an admin piece today. (Decided 23-Dec-2026.)

### Phase 1 — Account and session foundation

`User` model (`app/models/User.ts`) gains:

- `name` — display name, String, default `""`. Current admin gets `"Bhanu"`.
- `isActive` — Boolean, default `true`. Treat a missing value as active (`{ isActive: { $ne: false } }`) so old users work before the backfill.
- `tokenVersion` — Number, default `0`. Bump it on deactivate, demote and password reset, so old tokens die at once.
- `usernameKey` — lowercase `username`, unique. Existing users get it in the backfill; the script stops and lists collisions if two names differ only by case.
- Signup form fields (proposed 23-Dec-2026, waiting for the user's yes; add as optional with empty defaults so old users stay valid):
  - `username` (required, login name): 3–30 chars, only `a–z`, `0–9`, `_` and `-`; stored lowercase in `usernameKey`, unique; clear message if taken.
  - `name` (required, display name): 1–50 chars after trim; shown as the author name on new pieces.
  - `password` (required): at least 8 chars, at most 72 (bcrypt limit); not trimmed. A "confirm password" box on the form only, not stored.
  - `email` (optional for now): valid address, lowercase, unique if given. Not used for login and no emails are sent to members today. Make it required later only if we add email features.
  - Server always sets `isAdmin: false`, `isActive: true`, `tokenVersion: 0`; the request body cannot set them. Signup does not log the user in: after success it sends them to `/login` with a message. Rate-limit signup per IP (e.g. 5 per hour) to stop scripted accounts. New accounts never get old content: old pieces stay with the admin id.
  - Keep the first-account bootstrap in `/api/auth/register` unchanged.

Session helper (new, e.g. `app/lib/session.ts`, or extend `app/lib/jwt.ts`):

- `getActiveUser(request)` reads the token (Bearer as today; keep cookie support ready), verifies the JWT, then loads the `User` from MongoDB. Return `null` if the user is missing, inactive, or `tokenVersion` differs from the token (a token without `tokenVersion` counts as `0` so existing sessions survive the deploy). Return `{ id, username, name, isAdmin }` from the **database**, not from the token.
- JWT payload adds `tokenVersion`; login writes the current value.
- `POST /api/auth/login`: after a correct password, refuse an inactive account with 403 and a clear message (do not send a token or cookie; check the password first so an inactive account is not revealed by guessing names). Keep the rate limit.
- `GET /api/auth/me`: use `getActiveUser`, return the fresh DB user (`id`, `username`, `name`, `isAdmin`). A deactivated user gets 401 and `AuthProvider` logs out.
- `proxy.ts`: protect `/dashboard/:path*` for any valid token (no token → `/login`), `/dashboard/submissions` and `/users/:path*` for admins only (signed-in member → `/dashboard`). Old `/admin/:path*` paths redirect to their `/dashboard` versions. Proxy checks the JWT only (no DB). Every API and `/api/auth/me` do the DB check, so a deactivated session cannot act even if its cookie is still valid. Read `node_modules/next/dist/docs/` for Proxy conventions before editing (AGENTS rule).
- `app/types/index.ts`: drop `password` from the client `User`; add `name`.

Acceptance: existing admin login and `/api/auth/me` still work; a token with a wrong `tokenVersion` or an inactive user is rejected by `/api/auth/me` and every write API.

### Phase 2 — Ownership rules on content APIs

Models `Tale`, `Raw`, `Charm` gain `authorId: { type: ObjectId, ref: 'User', default: null, index: true }`. Keep the existing text `author` field as the display name.

Rules for every route (`app/api/tales/*`, `app/api/raw/*`, `app/api/charm/*`, `app/api/submissions/*`):

- **Create:** must be an active signed-in user (admin or member). Server sets `authorId = user.id`, `author = user.name || user.username`, `status = 'published'`, `publishAt = null`. Ignore `authorId`, `author`, `status`, `publishAt`, `deletedAt` from the body. Admin creates also get the admin's id.
- **Edit / delete / restore:** allowed for admin (any piece) or owner (`authorId === user.id`). Put the owner condition in the same Mongo query: `findOneAndUpdate({ _id, deletedAt: null, ...(user.isAdmin ? {} : { authorId: user.id }) })`. No load-then-check. If no piece matches, return 404 (does not reveal drafts).
- **Read by id:** admin or owner skips `publicListFilter`, so a member can open their own draft or future piece. Readers see exactly what they see today.
- **List `?mine=1`:** requires an active session; returns only `authorId = user.id`, including drafts and future dates. Public lists keep the current filter. `?mine=1` is what the common dashboard uses.
- **Deleted list / restore:** allow admin on all pieces, owner on own pieces only. Add the owner filter to `/api/*/deleted` and `/api/*/[id]/restore`.
- **Pinned:** admin only. A member's create/update ignores `pinned` (edit keeps the old value).
- **Validation:** check ObjectId format on raw and charm routes too (400, not 500). Tale PUT must keep existing tags when `tags` is not sent.
- **Guest submissions:** the review route keeps the text `author = authorName`. Set `authorId` to the admin who approves and keep the text name. Do not link the guest email or name to an account.
- Reuse one helper for `canManage` and the owner filter; do not copy the logic into each route.

Nothing old changes in behavior: old pieces have `authorId: null` before backfill, and members can only manage pieces whose `authorId` equals their own id, so old pieces stay admin-only the whole time.

### Phase 3 — Common dashboard, login and route copy

- New page `/dashboard` (guarded by `AuthGuard`, no `requireAdmin`). Header “Dashboard” with the user's name. Sections for **Tales**, **Raws**, **Charms** using `?mine=1`, showing own drafts and scheduled pieces. Each item has View, Edit, Delete (soft delete); own deleted items go to own recycle bin. “New Tale” goes to `/dashboard/new`; new Raw/Charm uses the existing inline add on `/raw` and `/charm`.
- `/dashboard` replaces `/admin`. Remove the `app/admin/*` pages. Old URLs redirect to the new ones: `/admin` → `/dashboard`, `/admin/create` → `/dashboard/new`, `/admin/edit/[id]` → `/dashboard/edit/[id]`, `/admin/submissions` → `/dashboard/submissions`.
- Admin tools in `/dashboard`: a “Review queue” link to `/dashboard/submissions`, a “Users” link to `/users` (both admin only), and an “All content” toggle (admin only) that lists every piece, not only the admin's own, with the same View/Edit/Delete actions. A member sees none of these and never gets the all-content list from the API.
- Tale create/edit pages usable by any active user: `/dashboard/new`, `/dashboard/edit/[id]` (share `TaleForm`; server sets ownership, never the client).
- Raw/Charm inline edit: show pencil, delete and add controls to the owner as well as the admin. Pencil opens the item inline (e.g. `/raw?edit=<id>`, `/charm?edit=<id>`). Pin stays admin-only.
- Reuse existing components (`AdminManageCard`, `AdminManageSection`, query hooks) with a small owner/mode prop; do not copy 200-line lists.
- All `/admin` links in the code change to the `/dashboard` paths: `Navbar.tsx`, `TalesList.tsx`, `TaleDetail.tsx`, `TaleForm.tsx`, `LoginForm.tsx`, `login/page.tsx`, `AdminManageCard.tsx`, `AdminManageSection.tsx`, and the review-queue link in `app/lib/notifyAdmin.ts`. `public/robots.txt`: replace `Disallow: /admin` with `Disallow: /dashboard` and `Disallow: /users`.
- `/submit` is for guests only: hide the “Send your words” link in the navbar for every signed-in user, and send a signed-in user who opens `/submit` to `/dashboard`. The public API and page stay the same for guests.
- Navbar: show `Dashboard` → `/dashboard` for every signed-in user; admin also gets `Users` → `/users`. Keep the existing single `sectionLinks` structure so desktop and mobile agree.
- Login: `LoginForm` and `/login` redirect every signed-in user to `/dashboard` (admin goes to `/dashboard` too, with the admin tools there). Change the copy: remove the `Admin` eyebrow and “Admin portal”; use neutral text such as “Sign in” and “Sign in to write and manage your pieces.” Add links to the signup page and a “New here? Create an account” line.
- New signup page `/signup` with the agreed fields (Phase 1), calls `POST /api/auth/register`, then sends the user to `/login`.

### Phase 4 — Users page and lockout guards

Checked 23-Dec-2026: this does not exist yet in the repo; build it here. The route is `/users` (admin only), not `/admin/users`.

- APIs: `GET /api/users` (admin only; list `name`, `username`, `isAdmin`, `isActive`, `createdAt`; never `password`; search/pagination) and `PATCH /api/users/[id]` (admin only; one action per call: `deactivate`, `reactivate`, `promote`, `demote`). All use `getActiveUser` from the DB.
- Guards, also on the server:
  - Deactivating your own account → 400/409.
  - Deactivating or demoting an active admin when `User.countDocuments({ isAdmin: true, isActive: true }) <= 1` → 409 “Cannot remove the last active admin.”
  - Deactivate: set `isActive: false` and `tokenVersion + 1`. Reactivate: set `isActive: true`; ownership and content do not change. Demote: `isAdmin: false` and `tokenVersion + 1`. Promote: `isAdmin: true`.
  - No delete endpoint.
- UI `/users` (AuthGuard `requireAdmin`): list users with role and active badges, created date, and actions with `ConfirmDialog`. Disable deactivate on own row and disable the last-active-admin actions, with a short reason. Add a Users link in the dashboard (admin only) and in the navbar admin links.

### Phase 5 — Backfill migration (old content)

Script (e.g. `scripts/backfill-ownership.mjs`, run with `node --env-file=.env.local scripts/backfill-ownership.mjs`):

1. **Dry run (default):** connect; find the admin with `User.findOne({ isAdmin: true })`. If there is not exactly one, stop with a clear message. Print counts of users missing `name`/`isActive`/`tokenVersion`/`usernameKey` and tales/raws/charms with `authorId` missing or null (including soft-deleted pieces).
2. **Apply (only with `--apply`, only after a database backup and the user's explicit approval):**
   - Set admin `name = "Bhanu"`; fill missing defaults on every user (`name: ""`, `isActive: true`, `tokenVersion: 0`, `usernameKey = username.toLowerCase()`). Do not touch `username`, `password`, or `isAdmin`.
   - `updateMany({ $or: [{ authorId: { $exists: false } }, { authorId: null }] }, { $set: { authorId: admin._id } })` on Tale, Raw and Charm.
   - Never touch content fields, `author` text, `status`, `publishAt`, `deletedAt`, `pinned`, `createdAt`, `updatedAt`.
   - Stop before any write if duplicate `usernameKey` values exist.
3. **Verify:** report 0 missing `authorId` per collection; total counts unchanged before/after; public `/api/tales`, `/api/raw`, `/api/charm` counts and first items unchanged; admin sees old pieces in `/dashboard`; a member cannot edit them.
4. **Rollback:** restore from the backup, or `$unset authorId` (safe: null `authorId` means admin-owned in code).

The script is idempotent. Do not run `--apply` without asking the user first (data change rule).

### Safe rollout order

Code first (schemas with safe defaults and owner rules), then backfill. Before the backfill: old pieces (`authorId: null`) are still public and admin-managed; members cannot touch them. After the backfill: old pieces are explicitly the admin's, with the same public view. No step rewrites or republishes old content.

### Open questions for the user

- Signup form fields and their rules: the list in Phase 1 is proposed and waits for the user's yes. Do not build the signup page until then.
- Answered on 23-Dec-2026: `/submit` is for guests only; member pieces publish at once; every signed-in user goes to `/dashboard`; `/admin` is removed and user management is at `/users`.

### Acceptance checks

1. Existing admin: login works with the same username/password; `/api/auth/me` returns the DB user with name “Bhanu”; old content is public as before and shows in `/dashboard` and `/admin`.
2. New member: signup (after fields are agreed), login → `/dashboard`; sees only own pieces; can create a tale/raw/charm whose `authorId` is their id; can edit/delete/restore own pieces; gets 404 when editing another user's piece; cannot pin; cannot set `authorId`/`author`/`status`/`publishAt` from the body.
3. Old content: counts and public lists unchanged after backfill; no old piece can be edited by a member; 404 on another owner's item.
4. Deactivation: content stays public; deactivated user's login gets 403; old token fails `/api/auth/me` and write APIs at once; reactivate lets them log in and keeps ownership.
5. Guards: self-deactivate blocked; deactivating or demoting the last active admin blocked; with two active admins, one can deactivate or demote the other; not possible to end with zero active admins.
6. `/login` copy is neutral and all users go to `/dashboard`; old `/admin` URLs redirect to `/dashboard` paths; `/users` and `/dashboard/submissions` redirect non-admins to `/dashboard`; `/submit` sends a signed-in user to `/dashboard` and shows no navbar link to them.
7. After each phase: `npx tsc --noEmit` exits 0 and `npx eslint <changed files>` exits 0. Run `graphify update .` after code changes. Do not commit; ask before any database write.

### Files expected to change (when the plan is implemented)

- Models: `app/models/Tale.ts`, `Raw.ts`, `Charm.ts`, `User.ts`
- Auth/session: `app/lib/jwt.ts` (+ new session helper), `app/api/auth/login/route.ts`, `me/route.ts`, `register/route.ts` (new signup), `AuthProvider.tsx`, `AuthGuard.tsx`, `proxy.ts`, `app/types/index.ts`, `authSlice.ts`, `app/actions/auth.ts`
- APIs: all `app/api/tales/*`, `app/api/raw/*`, `app/api/charm/*`, `app/api/submissions/[id]/review/route.ts`; new `app/api/users/route.ts`, `app/api/users/[id]/route.ts`
- UI: new `/dashboard` pages and components, `/users`, new `/signup`, `app/(routes)/login/page.tsx`, `app/components/auth/LoginForm.tsx`, `app/components/common/Navbar.tsx`, `app/components/tales/*`, `app/components/raw/*`, `app/components/charm/*`, removed `app/admin/*` with redirects, `app/lib/notifyAdmin.ts`, `public/robots.txt`
- Data: new `scripts/backfill-ownership.mjs`; `HANDOVER.md`

## Full audit — 13-Dec-2026

Scope: every public page, the admin pages, all API routes, config, assets and the lint baseline. Public pages were looked at in the browser at 390 px and 1440 px, in dark and light theme. Admin pages were not looked at in the browser (they need a login) and were read only.

### Fixed in this pass

- [x] P1 Security — server secrets in the build config. `next.config.ts` listed `MONGODB_URI` and `JWT_SECRET` under `env`. Next copies those values into the build and into any client bundle that reads the name, and a value missing at build time becomes `undefined` at runtime. Both are removed; the server reads them from `process.env` only. Acceptance: a deploy with the env vars set at runtime still reaches the database.
- [x] P1 Bug — the tale page could never show an error. `TaleDetail` tested the loading flags before `error`, and `isFetching`/`isRefetching` were part of the test, so a 404 or a network error drew the skeleton for ever, and every window-focus refetch flashed it. Checked in the browser: `/tales/<unknown id>` now shows "Failed to load the tale." with a back button.
- [x] P1 Performance — 3.9 MB audio on load. `AudioPlayer` created an `Audio` object on mount and called `play()`, so `/tales` and `/charm` downloaded `public/theme.mp3` for every reader and then hit the autoplay block. The element is now created on the first press. Checked by reading the code; the press itself is not yet clicked in the browser.
- [x] P1 Security — no limit on login attempts. `app/lib/loginRateLimit.ts` counts misses per IP and per username in the new `LoginAttempt` collection (five in fifteen minutes). `/api/auth/login` answers 429 with `Retry-After: 900` while a key is blocked, and a correct password deletes the keys. The window resets itself through the `expiresAt` TTL index and the time check. Checked with curl: attempts 1–5 give 401, the 6th gives 429, a blocked IP also blocks another username, and a blocked username also blocks another IP. After the rows were aged, the same requests gave 401 again, so a correct login works after the window. The temp rows were deleted after the test.
- [x] P2 UI — blockquote drew two borders. MUI-Tiptap adds a grey 4 px `::before` bar, and the prose styles add a 4 px brass border, so readers saw a grey bar next to a brass one. `app/globals.css` hides the `::before` bar inside `.prose`; the read-only text and the editor both use it. Checked in the browser on `/raw`: `::before` content is `none` and one brass border stays.
- [x] P2 Code — dead branch removed from `TalesList` (the same loading and error blocks were written twice), `any` in `handlePageChange` typed, `any` in `app/sitemap.ts` typed, three unused imports dropped from `app/page.tsx`.

### Open — P1 security

- [ ] The session token is kept in `localStorage` and sent as a Bearer header by `app/store/apis/apiClient.ts`, while the admin guard reads the httpOnly cookie. Any script that runs on the page can read the token. Next step: make the API routes read the token from the cookie in `proxy.ts` style (or a shared helper), then stop storing it in JavaScript. Acceptance: admin API calls work with the cookie alone and the token no longer appears in `localStorage`.
- [ ] The send limit counts one email only. A sender can rotate addresses, and there is no captcha or honeypot on `/submit`. Add a hidden honeypot field and a per-IP count. Acceptance: a script with a fresh email every time is still stopped.
- [ ] `app/types/index.ts` `User` declares `password`. Remove it from the client type.
- [ ] `next.config.ts` `allowedDevOrigins` contains the LAN IP `192.168.1.37`. Dev only, but drop it before release.

### Open — P2 performance and architecture

- [ ] No page renders its content on the server. Lists and the tale page are client components behind `dynamic()`, so the first paint is a skeleton and the words arrive after two round trips. Fetch the first page of tales in a server component and hydrate TanStack Query with it. Acceptance: the tale list HTML from `curl http://localhost:3000/tales` contains the card titles; compare Speed Insights LCP before and after.
- [ ] `/tales/[id]` `generateMetadata` makes a second API call to an absolute URL built from `NEXT_PUBLIC_SITE_URL`, so a local dev server asks the production API, and each view costs two API calls. `revalidate: 3600` also keeps an edited title for an hour. Acceptance: metadata comes from the same source as the page, and a hidden piece returns no metadata.
- [ ] Lists redraw the whole skeleton on every `isFetching` (page change, window focus), which reads as a full reload. Use `placeholderData: keepPreviousData` and a small inline spinner. `RawList` treats `isLoading || isFetching || isRefetching` as one state; standardise on the first load only.
- [ ] `public/theme.mp3` is 3.9 MB. Re-encode to about 1 MB (mono, 96 kbps) and keep the lazy load.
- [ ] `HeaderTitle` defaults `showAudioPlayer` to true, so a new section page gets the player without asking. Pass the flag on every page.

### Open — P3 UI/UX, accessibility, code quality

- [ ] 49 lint errors and 8 warnings remain (`npx eslint .`): `any` in `apiClient.ts`, `SelectField.tsx`, `Paginator.tsx`, `AdminManageCard.tsx`; `setState` inside an effect in `Navbar.tsx`, `ThemeContext.tsx`, `Paginator.tsx`; `require()` in `tailwind.config.js`; and the stray `fix_overwrite.js` at the repo root, which is not part of the app.
- [ ] `RawList.tsx` and `CharmList.tsx` are near copies (about 200 lines each). One list component with a `kind` prop would remove the copy, and so would a shared delete/pin handler.
- [ ] `formatShortDate` in `TaleCard` duplicates `formatDate` in `app/utils/helpers.ts`. Keep one date helper with a `withTime` option.
- [ ] In `AdminManageCard`, View and Edit for a RAW both go to `/raw`; there is no per-RAW page.
- [ ] Page headers differ: section pages use `HeaderTitle`, while `/submit` and the admin pages hand-write the same block with other sizes. Use `HeaderTitle` everywhere.
- [ ] The theme reads the system setting once at mount and has no `matchMedia` listener, so an OS theme change needs a reload.
- [ ] `NavTags` shows on `/about` and `/submit` where it duplicates the navbar; limit it to section pages.
- [ ] Cards and the tale page use `select-none` to deter copying, which also stops a reader from selecting text. Consider leaving selection on.
- [ ] Icon buttons use the `sm` size (34 px), below the 44 px touch target. Raise it for the phone layout.
- [ ] No `error.tsx`, `not-found.tsx` or `loading.tsx` exists; a thrown error falls back to the Next default screen. Add a root `not-found` and `error` that use the paper theme.

### Acceptance checks for the open items

1. Login limit (done): 10 wrong passwords in a minute give 429; a correct login after the window works.
2. Cookie auth: admin API calls succeed with only the cookie; no token in `localStorage`; the admin pages still redirect without it.
3. Server-rendered list: `curl /tales` HTML holds the card titles; LCP measured before and after.
4. Theme audio: the Network panel shows no `theme.mp3` request until the Theme button is pressed; the button then plays and pauses.
5. Lint debt: `npx eslint .` exits 0 with no new disables.
6. Error pages: `/tales/<unknown id>` shows the site's own error card (done), and a page that throws shows the new `error.tsx`.

## Files created or modified (recent)

- `app/models/Submission.ts`, `Tale.ts`, `Charm.ts`, `Raw.ts`
- `app/api/submissions/route.ts` (public POST, admin GET queue), `app/api/submissions/[id]/review/route.ts`
- `app/api/tales/route.ts`, `app/api/raw/route.ts`, `app/api/charm/route.ts`
- `app/lib/mailer.ts` (Nodemailer SMTP), `app/lib/notifyAdmin.ts` (admin notice), `app/lib/notifyAuthor.ts` (author notice on publish/schedule/reject), `app/api/submissions/[id]/review/route.ts` (calls the author notice), `app/components/admin/SubmissionQueue.tsx` (note wording)
- `app/lib/loginRateLimit.ts`, `app/models/LoginAttempt.ts`, `app/api/auth/login/route.ts` (login rate limit); `app/globals.css` (single blockquote border)
- `app/lib/visibility.ts`, `proxy.ts`, `app/api/auth/login/route.ts`, `app/api/auth/logout/route.ts`, `app/components/auth/LoginButton.tsx`
- Audit pass: `next.config.ts`, `app/page.tsx`, `app/sitemap.ts`, `app/components/tales/TaleDetail.tsx`, `app/components/tales/TalesList.tsx`, `app/components/common/AudioPlayer/AudioPlayer.tsx`
- `app/actions/submissions.ts`, `app/hooks/queries/useSubmissionsQuery.ts`, `app/hooks/mutations/useSubmissionMutation.ts`
- `app/admin/page.tsx`, `app/admin/submissions/page.tsx`
- `app/types/index.ts`, `app/store/apis/apiClient.ts`
- `AGENTS.md`, `HANDOVER.md` (this file)
- Knowledge graph: `graphify-out/` (untracked), `.agents/skills/graphify/`, `.claude/` (skills, settings, CLAUDE.md), `.codex/` (skills, hooks.json)

## Important architectural decisions

- Review happens in the admin queue, not by email. Email is a later task.
- Approved pieces store `author`, `submissionId`, `status`, `publishAt`.
- Approve claims the submission (`status: 'pending'` filter) before creating content; content failure reverts to pending.
- Draft date is read as start of that day, UTC; past or missing date gives 400.
- A tale with no description gets one from the first 180 letters of the text.
- Public lists filter drafts/future `publishAt` only for non-admins (shared helper `app/lib/visibility.ts`). A draft shows once `publishAt` has passed, so no scheduled job is needed.
- The navbar builds one `sectionLinks` list: an admin gets every link except `/submit`, plus the dashboard. Desktop and mobile menus use that list, so they cannot disagree.
- The admin pages are guarded in `proxy.ts` with a `token` cookie, because Proxy cannot read localStorage. The API routes keep their own `isAdmin` check.
- Mail goes out through Nodemailer over SMTP (`app/lib/mailer.ts`, `nodemailer` in `serverExternalPackages`), so any SMTP server works and no custom domain is needed. Port 465 uses implicit TLS; any other port uses STARTTLS. The notices are sent inside `after()`, so a slow mail server never delays the reader or the admin, and any failure is logged only. The admin notice sets `replyTo` to the author; the author notice sets `replyTo` to `ADMIN_EMAIL`. A published tale links to `/tales/<id>`; raws and charms link to their list.
- The rich text editor is loaded with `ssr: false`, because mui-tiptap needs an Emotion cache on the server.
- `next.config.ts` `allowedDevOrigins` must list `localhost` and `127.0.0.1`, or dev HMR and lazy chunks fail.

## Known bugs and blockers

- The lint baseline is red: 49 errors and 8 warnings in `npx eslint .`, all listed in the audit section.
- `JWT_SECRET` has no fallback: the API throws if it is missing. `AGENTS.md` still describes a hardcoded fallback that no longer exists.
- The login limit keeps its counts in MongoDB. A server that never reaches the database cannot count a miss; the login fails with 500 in that case anyway.
- No real submission created by the assistant (avoids writing to the user's MongoDB).
- The admin pages were not looked at in the browser during the audit: they need a login, and the assistant does not log in as the user.

## Tests executed and results

- `npx tsc --noEmit`: exit 0.
- `npx eslint` on changed files: exit 0.
- Dev server: `/tales`, `/raw`, `/charm`, `/admin/submissions`, `/submit` return 200.
- Dev server: `/admin` without a cookie gives 307 to `/`; with an admin cookie and with a bad cookie: 200 and 307. `/admin/submissions` = 200 with the cookie. Public pages `/`, `/tales`, `/raw`, `/charm`, `/submit`, `/sitemap.xml` = 200. `/api/tales` = 7 pieces, `/api/raw` = 36, `/api/charm` = 3, so the new filter hides nothing that was public.
- The 3-per-day limit and the timed-draft switch are not tested with real data: that needs new submissions or drafts, and the assistant does not write data.
- `GET /api/tales` returns published pieces.
- Audit pass: `npx tsc --noEmit` exit 0; `npx eslint` on the six changed files exit 0; full `npx eslint .` still reports the pre-existing 49 errors and 8 warnings.
- Browser at 390 × 844 and 1440 × 900: `/`, `/tales`, `/tales/[id]`, `/submit`, `/raw` show no horizontal overflow (`scrollWidth` never above the viewport), the grid is 1 column on the phone and 3 on the desktop, and light and dark theme both read well.
- `/tales/<unknown id>` shows the error card and a back button (the fix above).
- Login limit: 5 wrong passwords give 401 and the 6th gives 429 with the message "Too many attempts. Try again in 15 minutes."; a blocked IP or username stays blocked across the other key; after the rows were aged past their window, the same requests returned 401 again. Temp rows deleted afterwards.
- Blockquote: on `/raw`, the `::before` bar no longer renders and the 4 px brass border remains. Not looked at in the editor; it shares the same `.prose` rule.
- Mail (Task 14): `npx tsc --noEmit` exit 0; `npx eslint` on the changed files exit 0. Both routes compile with Nodemailer on the dev server: `POST /api/submissions` with an empty body gives 400 and the review route without a token gives 401. Not tested: a real send, an author email in a real inbox, and the author notice on a real review (needs a pending submission). Without SMTP keys the notice is skipped by a log line. The install used `--legacy-peer-deps` because of the existing `@mui/x-date-pickers` / `@mui/system` peer conflict.
- Not tested: the Theme button press itself, the audio download size in the Network panel, the admin pages on screen, a real correct login after a block, and a real login.
- Graphify (Task 15): `graphify extract . --code-only` exit 0 (138 code files, 766 nodes, 1936 edges, 36 communities); labeled the 36 communities and regenerated `GRAPH_REPORT.md`/`graph.json`; `graphify export html` and `graphify export wiki` exit 0; `graphify query`, `graphify def publicListFilter` and `graphify callers connectToDatabase` return the right files; `graphify update .` rebuilds the code graph. Not done: semantic extraction of docs/images (no LLM key), no real send or app behavior changed.

## Exact next steps for the incoming AI

1. Read `AGENTS.md` and this file.
2. Read the plan “Accounts, ownership and common dashboard — plan (23-Dec-2026)” above. The user answered the open questions on 23-Dec-2026; only the signup form fields proposed in Phase 1 wait for a yes. Ask that first, then start with Phase 1 (session helper and `User` fields).
3. Continue in order: Phase 1 (session helper and `User` fields), Phase 2 (ownership), Phase 3 (common dashboard replacing `/admin`, `/submit` for guests only, login and signup pages), Phase 4 (`/users` page and lockout guards). Do not run the Phase 5 backfill `--apply` without a backup and the user's explicit approval.
4. Keep old content behavior unchanged: no reader-facing change, no rewrite of old piece fields.
5. Ask the user before any item that changes deployment config or the database.
6. Do not commit; leave all changes uncommitted.
7. Run `npx tsc --noEmit` and `npx eslint <changed files>` after each phase, and `graphify update .` after code changes.
8. The old submission-feature pending items (SMTP keys and one real send) and the 13-Dec-2026 audit items remain open; the cookie-based API auth audit item overlaps Phase 1 and can be closed when `getActiveUser` replaces Bearer-only checks.