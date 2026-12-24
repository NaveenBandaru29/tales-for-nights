# Handover — Tales for Nights

## Current project status

Active feature: public submission flow (readers send tales/raws/charms without an account; admin reviews and approves). Work is uncommitted on branch `dev` (HEAD `c007528`). Tasks 1–12, the email notice code and the sitemap entries are done. A full-app audit ran on 13-Dec-2026: its findings, fixes and open items are in "Full audit — 13-Dec-2026" below. Open items from the feature work are listed under Pending tasks.

## Current task and objective

The next task is accounts, content ownership and a common dashboard. A plan was agreed with the user on 23-Dec-2026 and is written in "Accounts, ownership and common dashboard — plan (23-Dec-2026)" below. On 23-Dec-2026 the user answered the open questions: `/submit` is for guests only, member pieces publish at once, every signed-in user goes to `/dashboard`, `/admin` is removed (the admin tools merge into `/dashboard`, user management moves to `/users`), and the signup fields include optional phone and date of birth with login by username or email. Phases 1 to 4 and a signup, menu and shared-field pass are done (23-Dec-2026, uncommitted); in Phase 5 the script is written and dry-run, and `--apply` is postponed by the user (see Pending tasks). Email became required for new signups on the same day. The earlier submission feature (timed drafts, 3-per-day send limit, Nodemailer notices) and the 13-Dec-2026 audit fixes are done.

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

### Scroll-driven landing page (24-Dec-2026, not committed)

The spec and two mockups came from the user. New package: `lenis`. Framer Motion does the rest, so GSAP was not added.

- Everything is in `app/components/landing/`: `SmoothScrollProvider` (Lenis in the frame loop of Framer Motion, home page only), `StorySection`, `StoryVisual`, `StardustScrollPath` (shape in `stardustGeometry.ts`), `ChapterProgressRail`, `landing.css`. `app/page.tsx` puts them together.
- **Artwork:** paths, sizes and lights are in `storyAssets.ts`, files in `public/landing/`. The files are stand-ins: cut from the user's mockups, enlarged twice, background removed, split into layers. The set in use is `public/landing/v2/` (24-Dec-2026): star faces, ship, small figures and houses redrawn, pen hatching and uneven lines added, because the user found the first set AI-looking. The first set was removed on 24-Dec-2026; `ART_FOLDER` in `storyAssets.ts` names the folder in use. Images and .webm/.mp4 work; `.glb` does not, it would need three.js.
- "Venom" is now "Raw" in the navbar, the phone section tags, the landing page and the footer (user decision, 24-Dec-2026). On the same day the About page card and the browser title of `/raw` changed to Raw as well. The hidden breadcrumb name and the keyword of `/raw` followed later that day.
- Navbar: only Tales, Charm, Raw, About. Login, Sign up and "Send your words" are behind one person icon next to the theme button; for a signed-in user the account menu also holds Dashboard and Users. The footer keeps its earlier link columns (Read, Site with "Send your words" for guests, Account by role): the user asked for them back on 24-Dec-2026.
- The theme button (24-Dec-2026): one SVG in `ThemeToggle.tsx` turns from sun to moon, driven by the `dark` class (`.theme-icon` in `globals.css`). The new theme spreads from the button in a soft circle with a brass edge (700 ms, `document.startViewTransition`, only under `[data-theme-sweep]`, which `ThemeContext` sets). Reduced motion: at once. No View Transitions: only the icon moves. Checked in Chrome only.
- The dots of the trail have no fade on purpose: fading each one cost about 3 ms on every scroll frame.
- Checked in the running `next dev` with Chrome: 375, 768, 1280 and 1512 px, both themes, reduced motion, rail, menus as guest, member and admin (made-up sign-in), layout shift 0. tsc 0, eslint clean on the changed files. Not checked: production build, 60 fps on a real screen, a real phone, Safari, Firefox.

#### Check of the 24-Dec work (24-Dec-2026, not committed)

Fixed:
- Clicks made while the new theme spreads (0.7 s) were lost everywhere except on the theme button. `ThemeContext.tsx` now ends the sweep and passes the click on.
- `ChapterProgressRail.tsx` marked the next chapter on tall windows. It now measures at most 300 px from the top, and marks the last chapter at the end of the page.
- The rail dots have a larger target between 768 and 1279 px (`landing.css`).

Checked on a copy with made-up data: production build, tsc, 87 flow checks, landing page from 320 to 1920 px, both themes, reduced motion, axe on `/` and `/about`, all 17 pages in `next dev`. The only lint error was the known one in `Meteors.tsx`, a file that is now removed. Not checked: a real phone, Safari, Firefox.

### Lists while they reload, and a clean-up (24-Dec-2026, not committed)

Both asked for by the user.

- Tales, Raw and Charm keep the old list, dimmed to 60 %, while another page or search loads, as Users and the dashboard already did (`keepPrevious` of the list queries). After an edit, a pin or a delete the list stays at full strength and only the changed piece changes. The grey boxes show only when there is nothing to keep: a first load, the step after an empty result, "Try again" without a list.
- Removed, because nothing used them: `Meteors.tsx`, `TaleEditor.tsx`, `NavChip.tsx`, four icons in `public/Icons/` (HashTag, Next, Pin, Previous), the five starter pictures in `public/` (file, globe, next, vercel, window), `.eslintrc.json` (ESLint reads `eslint.config.mjs`), the package `@types/react-select` (react-select has its own types), the first landing artwork, the dated copies in `graphify-out/`, code that was commented out, unused `React` imports.
- Packages that no file imports but that must stay, because mui-tiptap, MUI or Tiptap needs them: `@emotion/styled`, `@mui/icons-material`, `date-fns`, `@tiptap/react`, `@tiptap/extension-heading`, `-image`, `-table`. `tailwind.config.js` is in use too (`@config` in `globals.css`).
- Checked on a copy with made-up data: production build, tsc 0, eslint 0, the lists with slow and failing answers at 1280 and 375 px, all flows, the landing page, 46 page views without a missing file. `next dev`: 6 guest pages open. A dev server that was running during the removal gave 500 on every page and needs a restart. Not checked: a real phone, Safari, Firefox.

### Animations in the whole app (24-Dec-2026, not committed)

Every animation now follows the rules of the Transitions section below. No package was added.

- `app/utils/motion.ts` holds the shared values for framer-motion: `EASE_SMOOTH_OUT`, `PANEL_OPEN` (0.4 s), `PANEL_CLOSE` (0.25 s) and `contentEnter`, the entrance of page content (12 px, 0.4 s, short delay by place). Use them for new motion.
- New classes in `globals.css`: `t-colors` (hover colours), `t-press--wide` (press of a wide row), `t-lift` (a card that rises under the mouse). Put `t-lift` inside a `group` element: the outer element stays still, so the card does not shake when the mouse is on its lower edge.
- Side panels (phone menu, review panel) open in 400 ms and close in 250 ms. `ScaleTransition.tsx` lets clicks through to the page as soon as a dialog or menu starts to close.
- The review panel keeps its text while it closes. Raw and Charm pieces no longer wait for the scroll to appear.
- The phone menu is rendered in `document.body` (`Navbar.tsx`). Inside the header, whose blur is on when the page is scrolled, the dark layer was only as tall as the header.
- The Close button of the phone menu has no tooltip on purpose: the tooltip opened outside the screen while the menu slid in, and made the page wider (375 px became up to 770 px).
- Left as they are: landing page entrances, theme sweep, toasts, spinner, skeleton.
- Checked on a copy with made-up data: tsc, production build, all flow checks, every animation measured and interrupted at 375 and 1280 px, light and dark, reduced motion, axe on five changed pages, landing page, 7 pages in `next dev`. The test browser crashed twice on the landing page and could not be made to crash again; the cause is not known. Not checked: a real phone, Safari, Firefox.

### Transitions (23-Dec-2026, committed in ca8b929)

Built with the `transitions-dev` skill. No package was added.

- Tokens and the `t-*` classes are in `app/globals.css`: `t-press` (buttons), `t-icon-swap`, `t-shake` (form errors), `t-reveal` (a list that replaces its skeleton). Things open in 250 ms and close in 150 ms.
- `app/components/ui/ScaleTransition.tsx` replaces `SlideUpTransition.tsx`. `DialogTransition` is used by `AppDialog`; `MenuTransition` by `ActionMenu`, the account menu, the phone editor options and `CustomTooltip`. Use these for a new pop-up.
- `app/components/ui/IconSwap.tsx` fades two icons in one place: password eye, theme music.
- "Reduce motion" is followed through `motion.reducedMotion` of each MUI theme and `MotionConfig` in `MuiThemeBridge.tsx`. A new `createTheme` needs the same option.
- Hover colours of the buttons apply only where the device can hover.
- Checked on a copy with made-up data: 87 flow checks pass, each transition measured at 375 and 1280 px, light and dark, and with reduced motion; every page opened in `next dev` without a message. Not checked: a real phone, Safari, Firefox.

Last check of everything together (23-Dec-2026, done, not committed):

- Fixed: a menu link to the list that is already open ("Tales" on `/tales?q=rain`, also Venom, Charm and Dashboard) changed the address but not the list or the search box. `useListAddress` now follows an address that a link changed, and `SearchBar` follows `initialQuery`.
- Known and small: a click on that link in the same instant as the search starts (about half a second after the last letter) can still keep the old search. Clearing the box helps.
- Checked on a separate copy with made-up accounts and a local database, on a production build: tsc 0, eslint 1 (`Meteors.tsx`, as before), `npm audit` 0. Lists, search, paging, reload and Back for guest, member and admin; the account page with two browsers; writing, review, recycle bin and users flows; the security checks. 17 main pages in `next dev` without a warning.
- The security check that counts live elements must leave out `application/ld+json`: that is the structured data.
- Not checked: the real database, a real phone, Safari, Firefox.

SEO check and gaps (23-Dec-2026, user request, done, not committed). It replaces what `SEO_IMPLEMENTATION_REPORT.md` and `SEO_QUICK_REFERENCE.md` say:

- `app/lib/seo.ts` is the one place for page tags: `pageMetadata` (title, description, canonical, Open Graph, X card) and `listMetadata` (page 2 and up get their own address, a search gets `noindex`). Every new public page uses it. Never put a canonical in `app/layout.tsx`: every page inherited it, so all of them named the home page as their original.
- A page's `openGraph` replaces the one of the layout, picture included, and Next.js does not add an `opengraph-image` file back to it. So the picture (`public/share-card.png`, 1200x630) is set in `pageMetadata`.
- Structured data goes through `JsonLd` (`app/components/seo/JsonLd.tsx`): site and publisher on the home page, breadcrumbs on the other pages, a list on `/tales`, `Article` + `ShortStory` on a tale. A draft or scheduled tale gets none, also for an admin.
- `/raw` and `/charm` keep `q` and `page` in the address like `/tales`. `listQuery` (`app/utils/listQuery.ts`) reads the address on the server and in the browser, `useListAddress` holds it in the lists. They replace `talesQuery` and `PIECES_FIRST_PAGE`; `app/utils/tales.ts` and `app/utils/pieces.ts` are gone.
- `Paginator` with `pageHref` draws the numbers as links, so a crawler reaches every page. Previous and Next at the end of a tale are links too.
- `robots.txt` no longer blocks `/_next/` (Google could not draw the pages), the favicon or `/login`. `/login` and `/signup` are `noindex`. `/api/*` sends `X-Robots-Tag: noindex`. The sitemap gives a date only where one is known.
- `app/apple-icon.png` replaces a link to a missing file. The X account is out of the tags. Decided by the user (23-Dec-2026): no social network accounts or profile links for now. The `twitter` tags that remain only set the preview of a shared link.
- Checks: see "Tests executed and results".

"Add Tale" button on `/tales` (23-Dec-2026, user request, done, not committed):

- `TalesList.tsx` shows it beside the search box for every signed-in user, in the same row layout as "Add Raw" and "Add Charm". It links to `/tales/new`. Guests do not see it.
- Checked in `next dev` on a separate copy with made-up accounts and a local database: guest, member (1280 and 375 px) and admin (768 px, light), 17 checks. tsc 0, eslint 0 on the file. Not checked: a production build, a real phone.

"Make admin" is commented out in `app/components/admin/UserManager.tsx` (23-Dec-2026, the user's choice: one admin for now). The note in the code says how to bring it back. The API still accepts `promote`.

Account settings page (23-Dec-2026, user request, done, not committed):

- `/account` for every signed-in user, linked in the account menu, the phone menu and the footer. One page with two forms: details (name, email, phone, date of birth) and change password. The username is shown but cannot be changed.
- `GET` and `PATCH /api/account`: own account only, and only those four fields. A new email needs the current password, must be free in any letter case, and has 5 tries an hour. A field that did not change is never refused, so an old account without a name or email can still save the rest (`checkAccountEdit` in `app/utils/signupRules.ts`).
- `POST /api/account/password`: current password, then 8 to 72 characters that differ from it. It raises `tokenVersion`, which signs out every other browser, and gives this one a new cookie (`setSessionCookie` in `app/lib/session.ts`, now also used by login).
- `refuseWrongPassword` (`app/lib/passwordCheck.ts`) allows 5 wrong passwords in 15 minutes per account, under its own key, so misses here never block signing in.
- Checked on a separate copy with made-up accounts and a local database: tsc 0, eslint 1 (`Meteors.tsx`, as before), production build, 88 checks in the build and in `next dev` (desktop, tablet, phone). The earlier security checks and the sign-in, menu and users flows still pass. Not checked: the real database, a real phone. The writing and review flows were not run again.
- Not part of this: resetting a forgotten password, and confirming a new email by mail (both need the SMTP keys).

Full check after the package upgrade (23-Dec-2026, done, not committed):

- Fixed: Mongoose warned on every save about the old option `new: true`; the 10 routes that used it now pass `returnDocument: 'after'`. `LocalDate` keeps a date on one line (it split on Venom cards at 375 px). `<html>` has `data-scroll-behavior="smooth"`, which Next.js 16 needs to jump, not glide, to the top of a new page.
- Checked on a separate copy with made-up accounts and a local database: tsc 0, eslint 1 (`Meteors.tsx`, as before), `npm audit` 0, production build. Guest, member and admin screens at 375, 768 and 1440 px in both themes; sign-up, login, writing, editing, search, delete, restore, review, users and logout. 16 main pages in `next dev` without a warning. After the last two fixes only the guest screens, the login, menu, users, Venom, Charm and recycle bin flows and `next dev` were repeated.
- Only with `npm start` on this computer: Back to a page sometimes shows `?_rsc=…` in the address. The page still works. It comes from a Next.js check of its own requests; a plain request to the live site did not get that redirect.
- Not checked: the real database, a real phone, Safari, Firefox.

Footer (23-Dec-2026, done, not committed):

- `Footer.tsx` stays a server component; the link columns are in the new `app/components/ui/FooterLinks.tsx`, which reads the sign-in state with the same rules as the navbar.
- New "Account" column. Guest: Login, Sign up. Member: Dashboard, New tale. Admin: also Review queue and Users. "Send your words" is under "Site" for guests only. Until the account is known, the column is invisible but keeps its place.
- The current page is marked in brass and with `aria-current`. Phone: two columns; 640 px: three under the intro; 768 px and up: four in one row.
- Checked on the dev server at 375, 640, 768 and 1280 px (no overflow), light and dark. Member and admin links were checked with a made-up account set in the page, not with a real login. eslint 0. `tsc` 0 after the package install. Not checked: a production build, a real phone.

Search on the dashboard and on `/tales` (23-Dec-2026, done, not committed):

- The search runs in the database, so it covers every page. Tales: title, overview, tags, author. Raws and charms: words, tags, author (`GET /api/charm` had no search before). The full text of a tale is not searched.
- `searchConditions` (`app/lib/visibility.ts`) builds it for all three. It is one more condition beside the public filter, so it never shows a draft, a scheduled or a deleted piece to a reader. It matches the author name readers see, never a login name: do not search the stored `author` of account pieces. `readSearch` (`app/lib/request.ts`) cuts the text to 100 letters; the text is escaped, and HTML tags in raws and charms do not match. A phrase is found across bold words and line ends (`htmlPattern`).
- Both pages keep the search and the page in the address (`q`, `page`). `listQuery` (`app/utils/listQuery.ts`) reads it on the server and in the browser; both must use it, or the first load no longer matches.
- `/charm` has the same search box as `/raw` (`PieceList`, no `searchable` option any more). These two keep the search in the address as well since the SEO work.
- On the dashboard one search covers the three tabs, and the counts show the matches.
- Checked on a separate copy with made-up data, in `next dev` and on a production build: 28 API checks, both pages in the browser at 375 and 1280 px in both themes. Not checked: the real database, a real phone.

Dashboard list with tabs (23-Dec-2026, done, not committed):

- `/dashboard` shows one kind at a time: tabs for Tales, Raws and Charms with their counts, one compact row per piece, 10 per page (it was three lists of 5, one after another). "My pieces" and "All content" share it (`Dashboard.tsx`, `AdminManageSection`, `AdminManageCard`).
- View, kind and page are in the address (`?view=all&type=raw&page=2`), so reload and Back keep the place. A member who opens `view=all` still gets only their own pieces.
- "All content" shows "By <name>" when the API gives a name. Raws and charms show two lines of plain text, not a read-only editor for each row, and have a "Pinned" mark.
- The list queries take `keepPrevious`: the old page stays, dimmed, while the next one loads. The API and its limit of 50 per page are unchanged.
- Checked with the upgraded packages on a separate copy with made-up data: tsc, build, eslint on the changed files, all three tabs at 375, 768 and 1440 px in both themes (no overflow, axe clean at 375 and 1440), paging, keyboard, delete on the last page, add, recycle bin, empty and error states. Not checked: the real database, a real phone.

Package upgrade (23-Dec-2026, in the code and installed by the user, not committed). `--legacy-peer-deps` is no longer needed.

- Everything is on its latest stable version (MUI 9, MUI X pickers 9, Tiptap 3, date-fns 4, framer-motion 15, Nodemailer 11, React 19.3), except three. ESLint stays on 9, because `eslint-plugin-react`, `-import` and `-jsx-a11y` (through `eslint-config-next`) do not accept 10. TypeScript is 6.0, because `eslint-config-next` accepts below 6.1 only. `@types/node` is 24, to match the Node version in use.
- `DateField`: the new picker reports nothing for a half-typed date, so the field checks its own parts and sends `incomplete`. Its CSS classes are now `MuiPickersInputBase-*`. On a phone, the calendar opens from the icon; a tap on the field types.
- `useExtensions`: `columnMinWidth` keeps table columns at 100 px on screen, as before. Tiptap 3 would use 25.
- `tsconfig.json` has no `baseUrl` any more (deprecated in TypeScript 6). The `@/*` paths work without it.
- Nodemailer 11 refuses a malformed address instead of repairing it; `sendMail` logs that and carries on.

Author names (23-Dec-2026, done, not committed): the quote card has "Tales for Nights" at the top and the author at the bottom. The tale page, tale cards, Venom and Charm show "By <name>". Without a name to show, that line is left out everywhere. Pieces without `authorId` have no name until Phase 5 runs on that database.

Security audit and fixes (23-Dec-2026, done, not committed). The user has the full report; this public repository gets only what the next AI needs:

- `next` and `eslint-config-next` go to 16.5.3 (security release of 15-Dec-2026). The package upgrade below includes it.
- `next.config.ts` sends the security headers. A new outside host for images, fonts, scripts or API calls must be added to the CSP there, or the browser blocks it.
- `app/lib/request.ts` (`readJsonObject`, `readPaging`: at most 50 per page) and `app/lib/pieceInput.ts` (`readPiece`, `pieceLimits`) read every body and list address. Use them in new routes.
- `visiblePieces` (`app/lib/visibility.ts`): only the owner and an admin get `authorId` and `submissionId`. Everyone gets `author`: the guest's name on a guest piece, else the current display name of the owner's account, or null. The stored `author` text of other pieces is never sent, because it can be a login name, and a display name equal to the login name is left out.
- Login and signup take a slot before the check (`takeSlot`), so parallel tries count. A correct login gives the address only its own try back. `isLoginBlocked` and `recordLoginFailure` are gone. `clientIp` trusts the last `x-forwarded-for` entry.
- Logout ends the token (`app/lib/revokedTokens.ts`, rows in the `LoginAttempt` collection until the token expires). Login, logout, signup and send refuse calls from other sites (`refuseForeignChange`).
- `app/sitemap.ts` reads the database instead of the public API.
- Checked on a separate copy with made-up data: 146 security checks (70 failed before), script injection in Chrome, the 87 flow checks, tsc, build, `npm audit` 0. In `next dev` 145 of 146 pass; the other is the Secure cookie flag, which is off there on purpose. Not checked: the real database, the live site, Vercel settings.
- Only an admin can restore a piece an admin deleted. A delete sets `deletedByAdmin` (`deletedFields`), a restore checks it (`restorableFilter`, both in `app/lib/ownership.ts`) and removes it. The member still sees the piece in their recycle bin, with a note instead of the button (`app/utils/restoreLock.ts`). Pieces deleted before this have no mark, so their owner can restore them.

Small issues and faster Venom and Charm pages (23-Dec-2026, done, not committed):

- `/raw` and `/charm` now send their first page of pieces with the HTML, like `/tales`. `app/components/raw/FirstPieces.tsx` reads them on the server and fills the query; both read the address with `listQuery` (`app/utils/listQuery.ts`). `app/lib/pieces.ts` holds the read, shared with `GET /api/raw` and `GET /api/charm`.
- An unknown, deleted or hidden tale now answers HTTP 404. `proxy.ts` checks the address on page loads (not on clicks inside the app) through `taleExists` (`app/lib/tales.ts`) and waits 3 seconds at most; then the page decides. A signed-in member who opens somebody else's draft still gets the not-found page with status 200.
- `NavTags` draws its pill after hydration. The prerendered 404 page does not know its address, so a wrong address under `/tales`, `/raw` or `/charm` threw React error 418.
- Tale text: the link beside a heading has a name and shows on focus; a table can be reached and scrolled with the keyboard (`ReachableTableView` in `useExtensions.ts`, reading only).
- Header: the logo and the account button take their names from their visible text. `Paginator` has its own small MUI theme, so dark pages no longer warn in dev.
- Checked with made-up data: 47 new checks and the 87 flow checks pass on the final production build; the 36 checks of the round before passed just before the last two small edits (header button name, 3-second limit); no message in `next dev`.
- `serverSelectionTimeoutMS: 5000` in `app/lib/mongodb.ts` (the default is 30 seconds). With the database off, `/raw` and `/charm` show "Try again" after 34 seconds (one try on the server, four from the browser) instead of more than 100. Five fresh connections to the real database from this computer, ping only, took about 0.4 seconds each. Not measured from Vercel.

Full UI/UX test and fixes (23-Dec-2026, done, not committed):

- Every page was opened as guest, member and admin at 375, 768 and 1440 px in both themes, on a copy of the app with a throwaway database. 26 issues are fixed. The user has the full list.
- `app/context/EmotionRegistry.tsx` sends the MUI styles ahead of the markup (`useServerInsertedHTML`). Without it, tale pages threw React error 418 when a streamed part arrived late. It needs `@emotion/cache`, now declared in `package.json` (it was already installed through `@emotion/react`). `npm install` stops on the older MUI peer conflict, so the line was added to both files by hand.
- Editor on phones (below 600 px): `PhoneMenuControls.tsx` shows one row and a "More options" pop-up. It closes when the editor gets the focus back, which every option does after it is applied.
- Shared pieces to reuse: `useNotify` (green note, `ConfirmProvider`), `LoadError` (failed list with Try again), `focusFirstError`, `isBlankHtml`, `escapeRegex`, `submissionLimits` (form, API and model).
- Light theme shades changed for contrast: brass `#8a5c22`, muted `#696255`, success `#2c7351`. They are also written in `MuiThemeBridge` and `CustomEditor/index.tsx`.
- Decided by the user (23-Dec-2026): keep the "Venom" and "RAW" wording as it is.
- Approved by the user and done (23-Dec-2026): Cancel on the tale form asks before it drops changes; the dashboard's "Add new raw" and "Add new charm" open `PieceFormDialog` in place; `.tale-text` (`globals.css`) puts 0.75em between the paragraphs of a tale and nothing around a blank line; `hiddenLabel` (`app/utils/hiddenLabel.ts`) shows "Draft" or "Scheduled" in the public lists, which only an admin can see. Checked at 375 and 1280 px, and the 87 flow checks pass again.

One shared pop-up with an X (23-Dec-2026, done, not committed):

- `app/components/ui/AppDialog.tsx` is the only place that uses the MUI `Dialog`: title, X, Escape, focus and the slide. `ConfirmDialog`, `RecycleBinDialog`, `UserDetailsDialog` and `PieceFormDialog` use it. Use it for every new pop-up.
- The X runs the same `onClose` as Escape, so the raw and charm form asks before it discards. `isBusy` turns the X, Escape and outside clicks off while an action runs.
- `ConfirmDialog` is now a MUI dialog too, so the dialog below it needs no focus or Escape workaround. `useFocusTrap` is still used by the phone menu. `ConfirmProvider` keeps the words until the dialog has closed.
- The review side panel and the phone menu are panels, not dialogs, and already had an X.
- Checked on a production build with made-up data at 1280 and 375 px: delete, restore, recycle bin, edit, discard, user details, deactivate. Not checked: real signed-in data, a real phone.

Pop-up forms for raws and charms (23-Dec-2026, done, not committed):

- `app/components/raw/PieceFormDialog.tsx` is the one add and edit form for both, in a dialog (full screen on phones). It replaces `RawForm.tsx` and `RawEditForm.tsx` (deleted). `PieceList` and `LinkedEditForm` (the dashboard's `?edit=<id>` link) both use it.
- A click outside does nothing. Cancel or Escape asks first when there are unsaved changes. A failed save keeps the dialog open with the message.
- `SelectField` has `overDialog`: the list draws above the dialog and never scrolls the page. Enter in the tag field does not save the piece.
- Checked on a production build with made-up data: add, edit, cancel, discard, failed save, dashboard link, 1280 and 375 px, both themes. Not checked: real signed-in data, a real phone keyboard.

**Phases 1 to 4 and the signup, menu and shared-field pass are done; Phase 5 is written and dry-run only: the user postponed `--apply` (see Pending tasks). The plan has no phase after it. The user then chose the open audit items, safer login and spam protection are done; so are faster pages and clean-up. Nothing is in progress.** The user wants one phase per turn: stop after each phase's checks and wait for a "continue". Each phase report must say briefly what was done and where the user can check it.

What the clean-up step did:

- `app/components/raw/PieceList.tsx` is the one list for raws and charms; `RawList` and `CharmList` only pass it their queries. Behavior is the same; on phones the Add Charm button is now full width and the raw Cancel button has the charm icon.
- `app/error.tsx`: error page in the site theme, with Try again.
- `Button` and `IconButton` are at least 44px on phones and unchanged from `sm` up. In `RawItem` the words start below the buttons on phones.
- Lint: 17 errors to 2. `ThemeContext` now reads the `dark` class on `<html>` instead of setting state in an effect. `fix_overwrite.js` was then deleted on the user's word, so 1 is left, in `app/components/ui/Meteors.tsx`, which nothing imports. The user has not asked to delete that one.

What the faster pages step did:

- `/tales` and `/tales/[id]` read MongoDB on the server and pass the result to TanStack Query (`HydrationBoundary`), so the words are in the HTML and the browser makes no first API call. `app/lib/tales.ts` holds the reads for both the pages and the API routes. When the read fails, the query stays empty and the browser asks the API as before.
- `getPageUser` (`app/lib/session.ts`) is `getActiveUser` for pages: an admin still gets drafts, a guest does not. Logout also calls `router.refresh()`, because visited pages now hold data for that user.
- The tale list no longer carries `content` (API answer 37.7 KB to 3.3 KB for 7 tales), and the two neighbours of a tale carry only a title. The tale is read once per request, and the metadata no longer comes from the deployed site with a 1 hour cache. An unknown tale shows the site's not-found page.
- `EditorTextReadOnly` shows plain paragraphs until the editor can run in the browser (`textParagraphs`). `LocalDate` writes the UTC date on the server and the local one after hydration. Entrance fades are off on the first load (`useHydrated`), because they kept the text invisible until the scripts ran.
- `public/theme.mp3`: 3.9 MB to 1.9 MB (mono, 64 kbps). The audit asked for 1 MB at 96 kbps, which is not possible for 4 minutes. The old file is in git.

What the spam protection step did:

- `/submit` has a hidden `website` field. When it is filled, `POST /api/submissions` answers 201 and saves nothing.
- At most 5 valid pieces per IP address in 24 hours, on top of 3 per email (`takeSlot` in `app/lib/loginRateLimit.ts`, key `submit:<ip>`, one atomic database step). Mistakes in the form do not count. The form text now says "Up to 3 pieces a day" (it said one).

What the safer login step did:

- The login token is only in the httpOnly `token` cookie. `getTokenFromRequest` (`app/lib/jwt.ts`) reads the cookie and no longer accepts a Bearer header; the login response has no token; `apiClient` sends none. `localStorage` keeps only `user` (id, username, name, role) as a hint for the first paint, and `authSlice` deletes an old `token` copy.
- A change (any method but GET and HEAD) that the browser marks as coming from another site is treated as a guest, on top of `SameSite=Lax`.
- After this step the user got 401 on every API call. The code was right, but the running `next dev` kept the old `jwt.ts` in memory (server Fast Refresh) while the browser had the new pages. Reproduced in a copy of the app; `experimental.turbopackServerFastRefresh: false` in `next.config.ts` fixes it there. Production is not affected. The user confirmed login works on the real database after a restart. After a change to shared server code, also check the running dev server and not only a build.
- Logout needs the server now. When it fails, the user stays signed in and sees a message. When the session check fails, the cookie is cleared too.

What Phase 5 did, with the users page changes the user asked for first:

- `scripts/backfill-ownership.mjs`: dry run by default. It uses the raw collections, so it builds no index and does not touch `updatedAt`. It stops on more than one admin (`--admin <username>` picks one) and on names or emails used twice. A piece whose `author` text is the name of a member is only listed, never given to the admin.
- Dry run on the real database, 23-Dec-2026: one admin, 3 users with missing fields, 8 tales, 36 raws and 3 charms to link, 0 left alone. Nothing was written.
- The signup name was lost because `next dev` keeps Mongoose in memory: the server started before the `User` fields were added, so the old schema dropped `name`, `email`, `phone` and the rest on save. `app/lib/staleModel.ts` now replaces the model on reload in development. The accounts `test` and `test2` were saved without those values, and they cannot be recovered.
- The first account on an empty database now keeps its name, email, phone and date of birth. The navbar shows the name, with the username when there is none.
- `/users` lists active users only. The bin beside the search lists deactivated users with Reactivate (`UserRecycleBin.tsx`). "View details" opens `UserDetailsDialog.tsx` from the new `GET /api/users/[id]` (admin only). Your own row offers only "View details"; the API still lets an admin drop their own role while another admin is active. `GET /api/users` takes `status=active|deactivated` and no longer returns `activeAdmins`.

What Phase 4 did, with three user requests of the same day (required email, password eye icon, skeleton loaders):

- `GET /api/users` (paging, search on name and username) and `PATCH /api/users/[id]` (`deactivate`, `reactivate`, `promote`, `demote`). Rules are in `app/lib/userAdmin.ts`: 401 guest, 403 member, 409 for your own deactivation and for the last active admin. The admin count is checked again after the write and the change is undone if two admins act at once.
- `/users` (admin only): `app/components/admin/UserManager.tsx`. The actions sit in the "..." pop-up menu (user request). That menu is now shared: `app/components/ui/ActionMenu.tsx`, also used by `AdminManageCard`. Users links are in the navbar and the dashboard.
- Promote does not raise `tokenVersion`, so a new admin must sign in again before the admin pages open.
- Email is required for new signups, in the form and the API. Old accounts without an email still sign in. The first-account path on an empty database is unchanged.
- `app/components/ui/PasswordField.tsx` has the show/hide eye; used in signup and login.
- Skeletons are in `app/components/ui/Loader.tsx`. `AuthGuard` takes a `fallback`, so `/dashboard`, `/users`, `/submissions`, `/tales/new` and `/tales/edit/[id]` no longer show a blank page while the session is checked. Also the login form, the review queue, the recycle bins, the editors, and `loading.tsx` for `/tales/[id]` and `/tales/edit/[id]`. The public lists already had them.

What the signup, menu and shared-field pass did (user request, after Phase 3):

- Shared form fields in `app/components/ui`: `FormField` (label, hint or error), `TextField` and `TextAreaField`, `DateField` (MUI date picker, value is `YYYY-MM-DD` text), `PhoneField` (`react-international-phone`, starts on India, value is `+` and digits, or empty when only the country code is there). Used in signup, login, the send form, the tale overview and the review queue.
- Signup has two columns from 768 px and the heading beside the form from 1024 px.
- Guests get Login and Sign up in the menu. The full menu bar now starts at 768 px (it was 640 px); below that is the menu button.
- Dates show as `DD-MMM-YYYY`; the rule is in `AGENTS.md`.
- Fixed on the way: the review queue sent the day before the chosen publish date for a browser ahead of UTC, such as India. `app/utils/dateText.ts` now keeps the local day.
- The phone field loads its flag pictures from cdnjs.cloudflare.com.

What Phase 3 did:

- `/dashboard` for every signed-in user: own tales, raws and charms (`?mine=1`, 5 per page, "Draft"/"Scheduled for" label, recycle bins). Admin also gets "My pieces / All content" and the review queue link. Code: `app/components/dashboard/Dashboard.tsx`, reusing `AdminManageSection` and `AdminManageCard`.
- `app/admin/*` is gone. New pages: `/tales/new`, `/tales/edit/[id]`, `/submissions`, `/signup`. `proxy.ts` redirects the old URLs, holds all guards, and sends a signed-in user from `/submit` to `/dashboard`.
- `POST /api/auth/register`: the first account on an empty database is still the admin; after that it is open signup. Rules are in `app/utils/signupRules.ts`, shared with the form. 5 tries per IP per hour, 409 for a taken username or email in any letter case (old users without `usernameKey` included).
- `app/hooks/useCurrentUser.ts` (`user`, `isAdmin`, `canManage(piece)`) decides which controls show. Owners see edit and delete on their own pieces; pin stays admin only. `/raw?edit=<id>` and `/charm?edit=<id>` open one piece for editing (`LinkedEditForm.tsx`).
- `/api/auth/me` clears the cookie when the app sent a token that is refused. Logout clears the query cache. `AuthGuard` sends guests to `/login` and members to `/dashboard`.
- The site has no visible link to `/login` or `/signup` for guests. It had none before; the plan does not ask for one. Raised with the user.

What Phase 2 did:

- `Tale`, `Raw`, `Charm` have `authorId` (indexed, default null).
- `app/lib/ownership.ts`: `manageableFilter(user)` (admin any piece, member own), `newPieceFields(user)`, `signInRequired()` (401). `app/lib/visibility.ts`: `publicListFilter(user)` and `readableFilter(user)` now take the database user from `getActiveUser`, not the token.
- Any active user can create; edit, delete, deleted list and restore work for the admin or the owner, with the owner condition inside the query (404 for others). `?mine=1` on the three lists returns only the caller's pieces (401 for guests). Pin is admin only. Raw and charm reject a bad ID with 400. Tale PUT keeps its tags when none are sent.
- An approved guest piece keeps the guest's name and gets the approving admin's `authorId`.
- Guests now get 401 on every raw and charm write (it was 403). The unused token-only `isAdmin()` is gone from `app/lib/jwt.ts`.
- Until the backfill, `?mine=1` does not list the admin's old pieces, and new admin pieces store the login username as `author`, because the admin's `name` is still empty. No page shows `author` today, but the public API returns it.

What Phase 1 did:

- `User` has `name`, `email`, `phone`, `dateOfBirth`, `isActive`, `tokenVersion`, `usernameKey`, `emailKey`. A pre-save hook sets both keys. Both unique indexes are sparse (the plan said sparse only for `emailKey`), so old users without a key do not block the index build before the backfill.
- `app/lib/session.ts`: `getActiveUser(request)` and `isActiveAdmin(request)`, both read the account from MongoDB. Every admin-only API route now uses `isActiveAdmin` instead of the token-only `isAdmin`.
- Login takes a username or an email in the `username` field. Lookup order: exact `username`, `usernameKey`, `emailKey`. The limit also counts per account id. An inactive account gets 403 after a correct password. `LoginForm` now shows the server's message.
- `/api/auth/me` returns `id`, `username`, `name`, `isAdmin` from the database.
- `proxy.ts` guards `/dashboard`, `/tales/new`, `/tales/edit`, `/submissions` and `/users`.

Left for later phases on purpose:

- Mongoose `autoIndex` is on, so the first run of the app with this model creates the `usernameKey`, `emailKey` and three `authorId` indexes in the connected database.

Before Phase 1: The plan is agreed, including the signup form fields (username, name, password required; email, phone and date of birth optional; login with username or email). Checked on 23-Dec-2026: the working tree has no `/users` page, no `/api/users` route, no `authorId` on content models and no `isActive` on `User` yet. The current admin can sign in and manage content at `/admin`; the merge into `/dashboard` and the user list at `/users` are part of the plan (Phases 3 and 4).

## Pending tasks

- [x] Phase 5 ran with `--apply` on the test database on 23-Dec-2026, after a backup and the user's yes. Every field was compared with the backup: only `authorId` on the pieces and the missing account fields changed.
- [x] Phase 5 also ran on the live database on 23-Dec-2026, with a verified backup and the user's yes, and the same comparison came out clean. No backfill is left to do; the deployed code ignores the new fields.
- A piece approved as "draft with a date" goes public on its own once the date arrives. `publicListFilter` no longer hides every draft: it hides `publishAt: null` pieces only when `status` is `'draft'`, and shows anything whose `publishAt` has passed.
- `POST /api/submissions` allows 3 pieces per email in any 24 hours (rolling window), with a 429 and a plain message after that.
- Admin pages are guarded on the server in `proxy.ts`: it reads the `token` cookie, checks `isAdmin` and redirects to `/` when the check fails. The login route now sets that cookie (httpOnly, 24 hours); the logout route and the Logout button clear it. A session from before this change has no cookie, so the user must log in again.
- No captcha on `/submit`; it has a trap field and limits per email and per IP address.
- [ ] **Later (kept on the list by the user, 23-Dec-2026): email notices.** The mail notices need SMTP keys and one real test send: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, `ADMIN_EMAIL`. Without the first three, each notice is skipped with a log line and the action still succeeds.
- No mail is tested with a real mailbox: there are no SMTP keys in `.env.local` yet.
- The draft hiding in detail routes is not tested against real drafts: the database has no draft pieces, and the assistant does not write data. Published pieces still return 200.
- `/submit` no longer prerender-fails: the editor is client-only. Other pages that mount `CustomEditor` on the server may still prerender-fail.

## Accounts, ownership and common dashboard — plan (23-Dec-2026)

Goal: open signup, a content owner link (`authorId`), deactivation, admin user management, and one common dashboard where every signed-in user sees their own content. Old content must not change for readers. Phases 1 to 3 are written; see Work in progress.

### Decisions from the user

- **Common dashboard, `/admin` removed.** All signed-in users (admin and members) go to `/dashboard`, which lists their own content. The current `/admin` page is close to that dashboard, so it is removed: admin-only tools (review queue, all-content view, users link) live in `/dashboard`. User management is at `/users` (admin only), not `/admin/users`. Old `/admin` URLs redirect to the matching `/dashboard` page so old links still work. (`/users` decided 23-Dec-2026.)
- **Ownership.** Add `authorId` to `Tale`, `Raw` and `Charm`. Old pieces with no `authorId` belong to the admin. The current admin's id is attached to all current content. New pieces made by the admin get the admin's id. Guest pieces approved from the submission queue keep their text `author` name and are attached to the admin id. Never link old content to a new account by name or email.
- **Current admin profile.** Set the current admin's display name to "Bhanu". Keep the admin's `username` and `password` unchanged so login still works (changing the login name is a separate step). New signup fields stay empty on existing users until the user agrees the signup form.
- **Deactivation: option A.** A deactivated user's content stays live for readers. The user cannot log in, edit or create. Reactivating gives access back. Their content stays owned by them. No account delete.
- **Admin lockout guards.** Block deactivating your own account. Block deactivating or demoting the last active admin.
- **No content edits in migration.** Backfill only adds fields; it must not change text, title, tags, dates, status, pin, or the author text of any piece.
- **Signup fields.** Agreed on 23-Dec-2026 (see Phase 1): username, name, password required; email (unique, works as a login name), phone and date of birth optional. Changed by the user on 23-Dec-2026: email is required for new signups. Duplicate username or email gives an error toast.
- **`/submit` is for guests only.** The navbar link is hidden for every signed-in user (members too, not only admin). A signed-in user who opens `/submit` by URL goes to `/dashboard`. Guests keep the page as today. (Decided 23-Dec-2026.)
- **Member pieces publish at once.** No review for member pieces; the server sets `status: 'published'` and `publishAt: null`, same as an admin piece today. (Decided 23-Dec-2026.)

### Phase 1 — Account and session foundation

`User` model (`app/models/User.ts`) gains:

- `name` — display name, String, default `""`. Current admin gets `"Bhanu"`.
- `isActive` — Boolean, default `true`. Treat a missing value as active (`{ isActive: { $ne: false } }`) so old users work before the backfill.
- `tokenVersion` — Number, default `0`. Bump it on deactivate, demote and password reset, so old tokens die at once.
- `usernameKey` — lowercase `username`, unique. Existing users get it in the backfill; the script stops and lists collisions if two names differ only by case.
- `emailKey` — lowercase `email`, unique and sparse (only when an email is set). Backfill fills it from existing emails; stop on duplicates.
- `phone` — String, optional, default `""`. `dateOfBirth` — Date, optional, default `null`. Both only for the profile; no email or SMS is sent to them.
- Signup form fields (agreed 23-Dec-2026; add as optional with empty defaults so old users stay valid):
  - `username` (required, login name): 3–30 chars, only `a–z`, `0–9`, `_` and `-`; stored lowercase in `usernameKey`, unique; duplicate gives 409 and an error toast on the form.
  - `email` (optional login name, but unique): valid address, lowercase in `emailKey`, unique; duplicate gives 409 and an error toast on the form. The email is optional, but the user can log in with email only when it is set.
  - `name` (required, display name): 1–50 chars after trim; shown as the author name on new pieces.
  - `password` (required): at least 8 chars, at most 72 (bcrypt limit); not trimmed. A "confirm password" box on the form only, not stored.
  - `phone` (optional): only digits and a leading `+`, 7–15 digits; empty is allowed. Not used for login today.
  - `dateOfBirth` (optional): a date in the past, not before 1900 and not after today; empty is allowed.
  - Server always sets `isAdmin: false`, `isActive: true`, `tokenVersion: 0`; the request body cannot set them. Signup does not log the user in: after success it sends them to `/login` with a message. Rate-limit signup per IP (e.g. 5 per hour) to stop scripted accounts.
  - Login accepts either the username or the email in one field (e.g. "Username or email"): the server looks up `usernameKey = value.toLowerCase()` or `emailKey = value.toLowerCase()`. The login rate limit still keys on the typed string, plus the resolved user id, so both names hit the same limit. The login error stays neutral ("Wrong username/email or password") so it does not reveal which part was wrong.
  - Keep the first-account bootstrap in `/api/auth/register` unchanged.

Session helper (new, e.g. `app/lib/session.ts`, or extend `app/lib/jwt.ts`):

- `getActiveUser(request)` reads the token (Bearer as today; keep cookie support ready), verifies the JWT, then loads the `User` from MongoDB. Return `null` if the user is missing, inactive, or `tokenVersion` differs from the token (a token without `tokenVersion` counts as `0` so existing sessions survive the deploy). Return `{ id, username, name, isAdmin }` from the **database**, not from the token.
- JWT payload adds `tokenVersion`; login writes the current value.
- `POST /api/auth/login`: after a correct password, refuse an inactive account with 403 and a clear message (do not send a token or cookie; check the password first so an inactive account is not revealed by guessing names). Keep the rate limit.
- `GET /api/auth/me`: use `getActiveUser`, return the fresh DB user (`id`, `username`, `name`, `isAdmin`). A deactivated user gets 401 and `AuthProvider` logs out.
- `proxy.ts`: protect `/dashboard/:path*`, `/tales/new` and `/tales/edit/:path*` for any valid token (no token → `/login`); `/submissions` and `/users/:path*` for admins only (signed-in member → `/dashboard`). Old `/admin/:path*` paths redirect to their new paths (`/dashboard`, `/tales/new`, `/tales/edit/[id]`, `/submissions`). Proxy checks the JWT only (no DB). Every API and `/api/auth/me` do the DB check, so a deactivated session cannot act even if its cookie is still valid. Read `node_modules/next/dist/docs/` for Proxy conventions before editing (AGENTS rule).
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

- New page `/dashboard` (guarded by `AuthGuard`, no `requireAdmin`). Header “Dashboard” with the user's name. Sections for **Tales**, **Raws**, **Charms** using `?mine=1`, showing own drafts and scheduled pieces. Each item has View, Edit, Delete (soft delete); own deleted items go to own recycle bin. “New Tale” goes to `/tales/new`; new Raw/Charm uses the existing inline add on `/raw` and `/charm`.
- Routes decided 23-Dec-2026: they act on tales or submissions, so they do not sit under `/dashboard`. `/submissions` (admin only, the review queue), `/tales/new` (new tale form), `/tales/edit/[id]` (edit one tale). `/tales/new` is a static segment next to the public `/tales/[id]`; Next.js gives static segments priority, and no tale id can be the word `new`, so there is no clash. Add no `new` handling to `/tales/[id]`.
- `/dashboard` replaces `/admin`. Remove the `app/admin/*` pages. Old URLs redirect to the new ones: `/admin` → `/dashboard`, `/admin/create` → `/tales/new`, `/admin/edit/[id]` → `/tales/edit/[id]`, `/admin/submissions` → `/submissions`.
- Admin tools in `/dashboard`: a “Review queue” link to `/submissions`, a “Users” link to `/users` (both admin only), and an “All content” toggle (admin only) that lists every piece, not only the admin's own, with the same View/Edit/Delete actions. A member sees none of these and never gets the all-content list from the API.
- Tale create/edit pages usable by any active user: `/tales/new`, `/tales/edit/[id]` (share `TaleForm`; server sets ownership, never the client). Guards in `proxy.ts`: `/submissions` admin only (member → `/dashboard`, no token → `/login`); `/tales/new` and `/tales/edit/:path*` need any valid token (no token → `/login`). `/dashboard/:path*` still needs a valid token.
- Raw/Charm inline edit: show pencil, delete and add controls to the owner as well as the admin. Pencil opens the item inline (e.g. `/raw?edit=<id>`, `/charm?edit=<id>`). Pin stays admin-only.
- Reuse existing components (`AdminManageCard`, `AdminManageSection`, query hooks) with a small owner/mode prop; do not copy 200-line lists.
- All `/admin` links in the code change to the `/dashboard` paths: `Navbar.tsx`, `TalesList.tsx`, `TaleDetail.tsx`, `TaleForm.tsx`, `LoginForm.tsx`, `login/page.tsx`, `AdminManageCard.tsx`, `AdminManageSection.tsx`, and the review-queue link in `app/lib/notifyAdmin.ts`. `public/robots.txt`: replace `Disallow: /admin` with `Disallow: /dashboard` and `Disallow: /users`.
- `/submit` is for guests only: hide the “Send your words” link in the navbar for every signed-in user, and send a signed-in user who opens `/submit` to `/dashboard`. The public API and page stay the same for guests.
- Navbar: show `Dashboard` → `/dashboard` for every signed-in user; admin also gets `Users` → `/users`. Keep the existing single `sectionLinks` structure so desktop and mobile agree.
- Login: `LoginForm` and `/login` redirect every signed-in user to `/dashboard` (admin goes to `/dashboard` too, with the admin tools there). Change the copy: remove the `Admin` eyebrow and “Admin portal”; use neutral text such as “Sign in” and “Sign in to write and manage your pieces.” Add links to the signup page and a “New here? Create an account” line.
- New signup page `/signup` with the agreed fields (Phase 1), calls `POST /api/auth/register`, then sends the user to `/login`.

### Phase 4 — Users page and lockout guards

Done 23-Dec-2026. The route is `/users` (admin only), not `/admin/users`.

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

- None. The signup fields were agreed on 23-Dec-2026.
- Answered on 23-Dec-2026: `/submit` is for guests only; member pieces publish at once; every signed-in user goes to `/dashboard`; `/admin` is removed and user management is at `/users`; signup fields as listed in Phase 1.

### Acceptance checks

1. Existing admin: login works with the same username/password; `/api/auth/me` returns the DB user with name “Bhanu”; old content is public as before and shows in `/dashboard` and `/admin`.
2. New member: signup (after fields are agreed), login → `/dashboard`; sees only own pieces; can create a tale/raw/charm whose `authorId` is their id; can edit/delete/restore own pieces; gets 404 when editing another user's piece; cannot pin; cannot set `authorId`/`author`/`status`/`publishAt` from the body.
3. Old content: counts and public lists unchanged after backfill; no old piece can be edited by a member; 404 on another owner's item.
4. Deactivation: content stays public; deactivated user's login gets 403; old token fails `/api/auth/me` and write APIs at once; reactivate lets them log in and keeps ownership.
5. Guards: self-deactivate blocked; deactivating or demoting the last active admin blocked; with two active admins, one can deactivate or demote the other; not possible to end with zero active admins.
6. `/login` copy is neutral and all users go to `/dashboard`; old `/admin` URLs redirect to `/dashboard`, `/tales/new`, `/tales/edit/[id]`, `/submissions`; `/users` and `/submissions` redirect non-admins to `/dashboard`; `/tales/new` and `/tales/edit/[id]` redirect guests to `/login`; `/submit` sends a signed-in user to `/dashboard` and shows no navbar link to them.
7. After each phase: `npx tsc --noEmit` exits 0 and `npx eslint <changed files>` exits 0. Run `graphify update .` after code changes. Do not commit; ask before any database write.

### Files expected to change (when the plan is implemented)

- Models: `app/models/Tale.ts`, `Raw.ts`, `Charm.ts`, `User.ts`
- Auth/session: `app/lib/jwt.ts` (+ new session helper), `app/api/auth/login/route.ts`, `me/route.ts`, `register/route.ts` (new signup), `AuthProvider.tsx`, `AuthGuard.tsx`, `proxy.ts`, `app/types/index.ts`, `authSlice.ts`, `app/actions/auth.ts`
- APIs: all `app/api/tales/*`, `app/api/raw/*`, `app/api/charm/*`, `app/api/submissions/[id]/review/route.ts`; new `app/api/users/route.ts`, `app/api/users/[id]/route.ts`
- UI: new `/dashboard` page and components, `/submissions`, `/tales/new`, `/tales/edit/[id]`, `/users`, new `/signup`, `app/(routes)/login/page.tsx`, `app/components/auth/LoginForm.tsx`, `app/components/common/Navbar.tsx`, `app/components/tales/*`, `app/components/raw/*`, `app/components/charm/*`, removed `app/admin/*` with redirects, `app/lib/notifyAdmin.ts`, `public/robots.txt` (add `Disallow: /submissions` and `Disallow: /tales/edit`)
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

- [x] Done 23-Dec-2026: the session token was kept in `localStorage`, where any script on the page could read it. It is now only in the httpOnly cookie. Acceptance: admin API calls work with the cookie alone and the token no longer appears in `localStorage`.
- [x] Done 23-Dec-2026: the send limit counted one email only. `/submit` now has a trap field and a per-IP count. Acceptance: a script with a fresh email every time is still stopped.
- [x] `app/types/index.ts` `User` no longer declares `password`.
- [ ] `next.config.ts` `allowedDevOrigins` contains the LAN IP `192.168.1.37`. Dev only, but drop it before release.

### Open — P2 performance and architecture

- [x] Done 23-Dec-2026 for `/tales`, `/tales/[id]`, `/raw` and `/charm`. Was: no page renders its content on the server. Lists and the tale page are client components behind `dynamic()`, so the first paint is a skeleton and the words arrive after two round trips. Fetch the first page of tales in a server component and hydrate TanStack Query with it. Acceptance: the tale list HTML from `curl http://localhost:3000/tales` contains the card titles; compare Speed Insights LCP before and after.
- [x] Done 23-Dec-2026 with the faster pages. Was: `/tales/[id]` `generateMetadata` makes a second API call to an absolute URL built from `NEXT_PUBLIC_SITE_URL`, so a local dev server asks the production API, and each view costs two API calls. `revalidate: 3600` also keeps an edited title for an hour. Acceptance: metadata comes from the same source as the page, and a hidden piece returns no metadata.
- [x] Done 24-Dec-2026, see "Lists while they reload, and a clean-up". Was: lists redraw the whole skeleton on every `isFetching` (page change, window focus), which reads as a full reload. Use `placeholderData: keepPreviousData` and a small inline spinner. `RawList` treats `isLoading || isFetching || isRefetching` as one state; standardise on the first load only.
- [x] Done 23-Dec-2026 (1.9 MB). Was: `public/theme.mp3` is 3.9 MB. Re-encode to about 1 MB (mono, 96 kbps) and keep the lazy load.
- [ ] `HeaderTitle` defaults `showAudioPlayer` to true, so a new section page gets the player without asking. Pass the flag on every page.

### Open — P3 UI/UX, accessibility, code quality

- [x] Done 23-Dec-2026, 2 left in unused files (see the clean-up step). Was: 49 lint errors and 8 warnings remain (`npx eslint .`): `any` in `apiClient.ts`, `SelectField.tsx`, `Paginator.tsx`, `AdminManageCard.tsx`; `setState` inside an effect in `Navbar.tsx`, `ThemeContext.tsx`, `Paginator.tsx`; `require()` in `tailwind.config.js`; and the stray `fix_overwrite.js` at the repo root, which is not part of the app.
- [x] Done 23-Dec-2026 (`PieceList`). Was: `RawList.tsx` and `CharmList.tsx` are near copies (about 200 lines each). One list component with a `kind` prop would remove the copy, and so would a shared delete/pin handler.
- [x] Done 23-Dec-2026 (`LocalDate`). Was: `formatShortDate` in `TaleCard` duplicates `formatDate` in `app/utils/helpers.ts`. Keep one date helper with a `withTime` option.
- [ ] In `AdminManageCard`, View and Edit for a RAW both go to `/raw`; there is no per-RAW page.
- [ ] Page headers differ: section pages use `HeaderTitle`, while `/submit` and the admin pages hand-write the same block with other sizes. Use `HeaderTitle` everywhere.
- [ ] The theme reads the system setting once at mount and has no `matchMedia` listener, so an OS theme change needs a reload.
- [ ] `NavTags` shows on `/about` and `/submit` where it duplicates the navbar; limit it to section pages.
- [ ] Cards and the tale page use `select-none` to deter copying, which also stops a reader from selecting text. Consider leaving selection on.
- [x] Done 23-Dec-2026. Was: icon buttons use the `sm` size (34 px), below the 44 px touch target. Raise it for the phone layout.
- [x] Done 23-Dec-2026. Was: no `error.tsx` exists (`not-found.tsx` and `loading.tsx` do); a thrown error falls back to the Next default screen. Add a root `error` that uses the paper theme.

### Acceptance checks for the open items

1. Login limit (done): 10 wrong passwords in a minute give 429; a correct login after the window works.
2. Cookie auth: admin API calls succeed with only the cookie; no token in `localStorage`; the admin pages still redirect without it.
3. Server-rendered list: `curl /tales` HTML holds the card titles; LCP measured before and after.
4. Theme audio: the Network panel shows no `theme.mp3` request until the Theme button is pressed; the button then plays and pauses.
5. Lint debt: `npx eslint .` exits 0 with no new disables.
6. Error pages: `/tales/<unknown id>` shows the site's own error card (done), and a page that throws shows the new `error.tsx`.

## Files created or modified (recent)

- Signup, menu and shared fields (23-Dec-2026): new `app/components/ui/FormField.tsx`, `TextField.tsx`, `DateField.tsx`, `PhoneField.tsx`, `app/utils/dateText.ts`; changed `SignupForm`, `LoginForm`, signup page, `SubmitForm`, `TaleForm`, `SubmissionQueue`, `Navbar`, `app/utils/signupRules.ts`, `app/globals.css`, `AGENTS.md`, `package.json`, `package-lock.json` (`react-international-phone` 4.8.0, installed with `--legacy-peer-deps`)
- Phase 3 (23-Dec-2026): new `app/(routes)/dashboard`, `signup`, `submissions`, `tales/new`, `tales/edit/[id]`, `app/components/dashboard/Dashboard.tsx`, `app/components/auth/SignupForm.tsx`, `app/components/raw/LinkedEditForm.tsx`, `app/hooks/useCurrentUser.ts`, `app/utils/signupRules.ts`; deleted `app/admin/*`; changed `proxy.ts`, the register and me routes, `loginRateLimit.ts`, `notifyAdmin.ts`, `AuthGuard`, `LoginButton`, `LoginForm`, login page, `Navbar`, `AdminManageCard`, `AdminManageSection`, the tales, raw and charm lists, cards, forms and recycle bins, the actions, types and auth mutation, `public/robots.txt`
- Phase 2 (23-Dec-2026): new `app/lib/ownership.ts`; changed `app/lib/visibility.ts`, `app/lib/jwt.ts`, `app/models/Tale.ts`, `Raw.ts`, `Charm.ts`, all `app/api/tales`, `raw` and `charm` routes, `app/api/submissions/[id]/review/route.ts`
- Phase 1 (23-Dec-2026): new `app/lib/session.ts`; changed `app/models/User.ts`, `app/lib/jwt.ts`, `app/lib/loginRateLimit.ts`, `app/api/auth/login/route.ts`, `app/api/auth/me/route.ts`, `proxy.ts`, `app/types/index.ts`, `app/store/slices/authSlice.ts`, `app/actions/auth.ts`, `app/components/auth/LoginForm.tsx`, and the guard line in all `app/api/tales`, `raw`, `charm` and `submissions` routes (plus `any` types removed there so lint passes)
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

- SEO (23-Dec-2026), on a separate copy with made-up data: tsc 0, eslint 0 on the changed files, production build. 358 tag checks (titles, descriptions, canonicals, pictures, structured data, 404s, sitemap, robots, nothing hidden leaks). 80 browser checks in the build (search, paging, reload, new tab, tale links, dashboard, add and edit forms, 6 pages at 375 and 1280 px in both themes with axe). In `next dev`: the 358 tag checks, and the list, tale and signed-in checks after one fix (a state change during render in `PieceList`). Speed on a slow phone did not change: largest text after about 1.6 seconds, layout shift at most 0.03. Not checked: the live site, Google's own test tools, the real database, a real phone.

- Package upgrade (23-Dec-2026), on a separate copy with made-up data: `npm ci` and `npm install` from the new lock file without flags, `npm audit` 0, tsc 0, build passes, eslint 1 error (`Meteors.tsx`, as before). Old and new builds compared in Chrome at 1280 and 375 px on 15 pages: same look except the date field. A piece with every kind of formatting saves to identical HTML. Signup date by keyboard, half-typed, and by the phone picker; editor buttons, table and link menus, review drawer, action menu, delete question. `next dev`: 13 pages, no console error besides the missing database. One mail to a local test server; one read of the test database with Mongoose. Not tested: a real phone, Safari, Firefox, the deployed site, saving to the real database.
- Author names (23-Dec-2026): tsc 0, eslint 0 on the changed files, offline checks of `visiblePieces` pass (guest, member, owner, admin; login name, empty name, no owner). As a guest on the dev server: real cards from a tale and from Venom, and the pages at desktop and 375 px. Not tested: signed in, a real guest piece, a production build.
- Full UI/UX test (23-Dec-2026): 87 browser checks pass (login, signup, send form, review queue, tales, Charm, Venom, users, recycle bins, menu, error states). 132 page views: no overflow and no page errors. Error 418 happened in 7 of 20 repeat visits before the fix and 0 of 72 after. tsc 0, build passes, eslint 1 error (`Meteors.tsx`). Not tested: the real database, a real phone, Safari, Firefox, the deployed site.
- Clean-up (23-Dec-2026): the old and new lists were driven through the same script in the browser with made-up data (load, add form, pin, unpin, delete, edit, page 2, search). The text and API calls were identical for both. An admin, a member and a guest get the right buttons. Button sizes and the error page were checked at 375px on a production build, and the theme button both ways. tsc 0, build passes, eslint 2 errors.
- Faster pages (23-Dec-2026): production build on the real database, reading only. `/tales` HTML holds all 7 titles; the tale page HTML holds the same text as the editor shows; no API call and no layout shift on load; next and previous work; with the database down both pages fall back to the skeleton and the API. The list API answer equals the old one except for `content`. 5 offline checks of `textParagraphs`. Not tested: signed in, and how the new music file sounds.
- Spam protection (23-Dec-2026): 8 offline checks of the real route on in-memory data, first seen failing, then passed (trap, limit per address, reset after a day, 12 requests at once, limit per email). The trap was also checked on the running dev server. Not tested: the limit against the real database, because that writes pieces.
- Safer login (23-Dec-2026): `npx tsc --noEmit` exit 0; `npx eslint` on the changed files reports only the 5 older `any` errors in `apiClient.ts`; `next build` passes; `graphify update .` done. 20 offline checks of the real login, me, logout, users and tales code passed (no token in the body, cookie flags, Bearer header refused, changes from another site refused). Browser with made-up accounts at 1280 and 375 px: login, reload, old copy removed, logout, failed logout. The user logged in on the real database. Not tested: the deployed site.
- Phase 5 and users page changes (23-Dec-2026): `npx tsc --noEmit` exit 0; `npx eslint` reports no error in the changed files; `next build` passes; `graphify update .` done. 72 offline checks on in-memory data passed (users API, signup name, replaced schema, backfill dry run, apply, second run and every stop). Browser with made-up accounts at 1280 and 375 px: own row menu, details, deactivate, bin, reactivate. The backfill dry run ran on the real database. Not tested: `--apply` on a real database, a signup against the real database.
- Phase 4 (23-Dec-2026): `npx tsc --noEmit` exit 0; `npx eslint` on the changed files 0 errors; `next build` passes; `graphify update .` done. 47 offline checks of the real users, me and register API on in-memory data passed. The built app was used in a browser with made-up accounts: deactivate, make admin, last-admin lock, removing your own role, search, the action menu by mouse and keyboard, the dashboard menu, the eye icon, skeletons on `/users`, `/dashboard` and `/tales/new`, at 1280, 768 and 375 px. Not tested: the real database, a real phone, the look of the editor, recycle bin, login, review queue and tale page skeletons.
- Signup, menu and shared fields (23-Dec-2026): `npx tsc --noEmit` exit 0; `npx eslint` on the changed files exit 0; `next build` passes; `graphify update .` done. Built app checked in a browser with made-up answers in place of the API: signup at 1366x650, 1280x640, 1024x700, 768x1024 and 375x812, dark and light, empty and half-typed fields, menu for guests, login, send form errors, review queue publish date. Not tested: the real database, a real phone (the picker opens as a dialog there), the tale form.
- Phase 3 (23-Dec-2026): `npx tsc --noEmit` exit 0; `npx eslint` on the changed files exit 0; `npm run build` passes; `graphify update .` done. 33 offline checks passed (signup rules, conflicts, limit, redirects, guards). The built app was used in a browser with the real API code on made-up in-memory data: signup, duplicate name toast, login, member dashboard, own edit and delete, refused edit of another piece, admin "All content" with paging, old URL redirect, logout, 390 px width. Not tested: the real database, a filled review queue, light theme.
- Phase 2 (23-Dec-2026): `npx tsc --noEmit` exit 0; `npx eslint` on the changed files exit 0; `graphify update .` done. A throwaway script ran the real content and review routes against in-memory stubs: 80 checks passed (guest, member, other member and admin on every action). Not tested: the real database, the browser, `npm run build`.
- Phase 1 (23-Dec-2026): `npx tsc --noEmit` exit 0; `npx eslint` on the changed files exit 0; `graphify update .` done. A throwaway script ran the real login, me, tales POST and proxy code against in-memory stubs: 21 checks passed (old admin without new fields, login by username and email, old token without `tokenVersion`, bumped version, inactive account, shared limit, all proxy paths). Not tested: the real database, the browser, `npm run build`.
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
2. Read the plan “Accounts, ownership and common dashboard — plan (23-Dec-2026)” above. All open questions are answered. Phases 1 to 4 and the signup, menu and shared-field pass are done. `scripts/backfill-ownership.mjs` is written and dry-run. It has run on both databases (see Pending tasks). No step is chosen after clean-up; the open audit items and the email notices remain.
4. Keep old content behavior unchanged: no reader-facing change, no rewrite of old piece fields.
5. Ask the user before any item that changes deployment config or the database.
6. Do not commit; leave all changes uncommitted.
7. Run `npx tsc --noEmit` and `npx eslint <changed files>` after each phase, and `graphify update .` after code changes.
8. The old submission-feature pending items (SMTP keys and one real send) and the 13-Dec-2026 audit items remain open.