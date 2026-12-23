# Graph Report - tales-for-nights  (2026-12-23)

## Corpus Check
- 201 files · ~71,028 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .ico 1)

## Summary
- 1136 nodes · 3485 edges · 73 communities (47 shown, 26 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `64c9cacd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- PieceList.tsx
- LinkedEditForm.tsx
- SignupForm.tsx
- index.tsx
- SubmissionQueue.tsx
- IconButton
- authSlice.ts
- Dashboard.tsx
- useExtensions.ts
- dependencies
- Dev Dependencies and ESLint
- User.ts
- ConfirmProvider.tsx
- TypeScript Configuration
- charm.ts
- react
- Quote Card Export
- notifyAuthor.ts
- ESLint Configuration
- Tailwind Typography Config
- npm Scripts
- app/layout.tsx
- DetailsForm.tsx
- next
- signupRules.ts
- TextField.tsx
- @tiptap/extension-font-family
- Button
- @tiptap/extension-italic
- backfill-ownership.mjs
- Dashboard.tsx
- PieceFormDialog.tsx
- auth.ts
- package.json
- PostCSS Config
- @tiptap/extension-strike
- userAdmin.ts
- @tiptap/extension-task-list
- SignupForm
- @tiptap/extension-table-header
- tales/[id]/page.tsx
- Loader.tsx
- TaleDetail.tsx
- login/route.ts
- submissions/route.ts
- PieceList
- FooterLinks.tsx
- ThemeContext.tsx
- account/route.ts
- register/route.ts
- useListAddress
- store/index.ts
- next.config.ts
- NavChip.tsx
- LazyLoader
- lyrics/page.tsx
- @tiptap/extension-code
- @tiptap/extension-code-block
- @tiptap/extension-color
- @tiptap/extension-placeholder
- @tiptap/extension-gapcursor
- @tiptap/extension-history
- @tiptap/extension-horizontal-rule
- @tiptap/extension-table-cell
- @tiptap/extension-text-align
- @tiptap/extension-underline
- @tiptap/pm

## God Nodes (most connected - your core abstractions)
1. `next` - 85 edges
2. `react` - 73 edges
3. `getActiveUser()` - 52 edges
4. `connectToDatabase()` - 51 edges
5. `Button` - 42 edges
6. `signInRequired()` - 36 edges
7. `useCurrentUser()` - 31 edges
8. `IconButton` - 31 edges
9. `lucide-react` - 29 edges
10. `CustomTooltip()` - 28 edges

## Surprising Connections (you probably didn't know these)
- `SearchBar()` --calls--> `SearchIcon()`  [EXTRACTED]
  app/components/raw/SearchBar.tsx → public/Icons/SearchIcon.tsx
- `DateFieldProps` --inherits--> `FieldNote`  [EXTRACTED]
  app/components/ui/DateField.tsx → app/components/ui/FormField.tsx
- `GET()` --indirect_call--> `toManagedUser()`  [INFERRED]
  app/api/users/route.ts → app/lib/userAdmin.ts
- `proxy()` --calls--> `verifyToken()`  [EXTRACTED]
  proxy.ts → app/lib/jwt.ts
- `proxy()` --calls--> `taleExists()`  [EXTRACTED]
  proxy.ts → app/lib/tales.ts

## Import Cycles
- None detected.

## Communities (73 total, 26 thin omitted)

### Community 0 - "PieceList.tsx"
Cohesion: 0.25
Nodes (10): words, RawItem(), TaleCard(), LocalDate(), LocalDateProps, QuoteCardButton(), QuoteCardButtonProps, hiddenLabel() (+2 more)

### Community 1 - "LinkedEditForm.tsx"
Cohesion: 0.16
Nodes (21): createRaw(), deleteRaw(), getAllRaws(), getDeletedRaws(), getRawById(), restoreRaw(), updateRaw(), LinkedEditForm() (+13 more)

### Community 2 - "SignupForm.tsx"
Cohesion: 0.21
Nodes (13): ReviewActions(), send(), emptyForm, FormValues, DateField(), handleChange(), DateFieldProps, paperSx (+5 more)

### Community 3 - "index.tsx"
Cohesion: 0.17
Nodes (16): EditorMenuControls(), CustomEditor(), CustomEditorProps, EditorTextReadOnly, TabPanel, TabPanelProps, TextEditor, TextEditorProps (+8 more)

### Community 4 - "SubmissionQueue.tsx"
Cohesion: 0.07
Nodes (51): getSubmissions(), reviewSubmission(), createTale(), deleteTale(), restoreTale(), updateTale(), getUser(), getUsers() (+43 more)

### Community 5 - "IconButton"
Cohesion: 0.12
Nodes (24): UserRecycleBin(), Navbar(), navLinks, UserAvatar(), ThemeToggle(), ActionMenuProps, dangerSx, itemSx (+16 more)

### Community 6 - "authSlice.ts"
Cohesion: 0.33
Nodes (5): AuthResponseData, authSlice, AuthState, initialState, User

### Community 7 - "Dashboard.tsx"
Cohesion: 0.16
Nodes (16): getDeletedTales(), CharmRecycleBin(), EditorTextReadOnly(), RichText(), useExtensions(), kinds, tabsSx, RawRecycleBin() (+8 more)

### Community 8 - "useExtensions.ts"
Cohesion: 0.06
Nodes (33): CustomLinkExtension, CustomSubscript, CustomSuperscript, ReachableTableView, UseExtensionsOptions, @tiptap/core@^3.35.3, @tiptap/extension-bold@^3.35.3, @tiptap/extension-bullet-list@^3.35.3 (+25 more)

### Community 9 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, date-fns@^4.4.0, @emotion/cache@^11.14.0, @emotion/styled@^11.14.1, framer-motion@^15.0.3, lucide-react@^1.96.0, mongoose@^9.13.6, @mui/icons-material@^9.6.0 (+22 more)

### Community 10 - "Dev Dependencies and ESLint"
Cohesion: 0.08
Nodes (24): config, devDependencies, baseline-browser-mapping@^2.11.46, eslint@^9.39.5, eslint-config-next@16.5.3, tailwindcss@^4.3.5, @tailwindcss/postcss@^4.3.5, @types/node@^24.19.5 (+16 more)

### Community 11 - "User.ts"
Cohesion: 0.18
Nodes (14): POST(), refuse(), handleSubmit(), refuse(), refuseWrongPassword(), readJsonObject(), setSessionCookie(), hashPassword() (+6 more)

### Community 12 - "ConfirmProvider.tsx"
Cohesion: 0.16
Nodes (14): ActionPreset, ConfirmActionType, ConfirmDialog(), ConfirmDialogProps, ConfirmTone, PRESETS, TONE_ICON, ConfirmContext (+6 more)

### Community 13 - "TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 14 - "charm.ts"
Cohesion: 0.18
Nodes (19): createCharm(), deleteCharm(), getAllCharms(), getCharmById(), getDeletedCharms(), restoreCharm(), updateCharm(), CharmList() (+11 more)

### Community 15 - "react"
Cohesion: 0.09
Nodes (14): AudioPlayerProps, AudioPlayer, HeaderTitleProps, navLinks, NavTags(), cardItemVariants, containerVariants, PaginatorProps (+6 more)

### Community 16 - "Quote Card Export"
Cohesion: 0.29
Nodes (10): handleDownload(), COLORS, downloadQuoteCard(), QuoteCardData, renderQuoteCard(), buildBodyLines(), slugify(), stripHtml() (+2 more)

### Community 18 - "notifyAuthor.ts"
Cohesion: 0.21
Nodes (14): getTransporter(), Mail, sendMail(), siteUrl(), AdminNotice, notifyAdminOfSubmission(), sendAdminNotice(), formatDay() (+6 more)

### Community 19 - "ESLint Configuration"
Cohesion: 0.33
Nodes (5): extends, rules, @typescript-eslint/no-explicit-any, next/core-web-vitals, next/typescript

### Community 20 - "Tailwind Typography Config"
Cohesion: 0.33
Nodes (5): @mui/system@^9.6.0, @tailwindcss/typography@^0.5.20, @mui/system, @tailwindcss/typography, { typography }

### Community 21 - "npm Scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 22 - "app/layout.tsx"
Cohesion: 0.14
Nodes (13): AuthProvider(), AuthProviderProps, createStyleCollector(), EmotionRegistry(), TanstackProvider(), displaySerif, metadata, NavTags (+5 more)

### Community 23 - "DetailsForm.tsx"
Cohesion: 0.19
Nodes (14): DetailsForm(), bind(), bindText(), handleChange(), handleSubmit(), toValues(), FormError(), emptyForm (+6 more)

### Community 24 - "next"
Cohesion: 0.06
Nodes (97): POST(), GET(), GET(), PATCH(), DELETE(), GET(), PUT(), GET() (+89 more)

### Community 25 - "signupRules.ts"
Cohesion: 0.28
Nodes (8): AccountErrors, Body, checkAccountValues(), Errors, firstBirthDate, isPastDate(), SignupErrors, text()

### Community 26 - "TextField.tsx"
Cohesion: 0.19
Nodes (17): FormErrors, Kind, kinds, tagOptions, fieldAria(), FieldNote, FormField(), FormFieldProps (+9 more)

### Community 28 - "Button"
Cohesion: 0.14
Nodes (17): LogoutButton(), LogoutButtonProps, AudioPlayer(), Button, buttonClasses(), ButtonClassOptions, ButtonProps, ButtonSize (+9 more)

### Community 30 - "backfill-ownership.mjs"
Cohesion: 0.29
Nodes (7): backfill(), duplicates(), lower(), main(), missingUserFields(), noOwner, PIECES

### Community 31 - "Dashboard.tsx"
Cohesion: 0.13
Nodes (16): AdminManageCard(), AdminManageCardProps, excerpt(), ManagedItem, ManagedKind, AdminManageSection(), AdminManageSectionProps, kinds (+8 more)

### Community 32 - "PieceFormDialog.tsx"
Cohesion: 0.16
Nodes (18): CustomEditor, PieceForm(), handleSubmit(), PieceFormDialog(), close(), requestClose(), PieceFormDialogProps, PieceFormProps (+10 more)

### Community 33 - "auth.ts"
Cohesion: 0.20
Nodes (13): changePassword(), login(), register(), updateAccount(), LoginForm(), useChangePasswordMutation(), useLoginMutation(), useRegisterMutation() (+5 more)

### Community 34 - "package.json"
Cohesion: 0.08
Nodes (25): @emotion/react@^11.14.0, jsonwebtoken@^9.0.3, @mui/x-date-pickers@^9.20.0, nodemailer@^11.1.0, react-international-phone@^4.8.0, @reduxjs/toolkit@^2.17.0, @tiptap/extension-heading@^3.35.3, @tiptap/extension-task-item@^3.35.3 (+17 more)

### Community 37 - "userAdmin.ts"
Cohesion: 0.21
Nodes (16): GET(), lastAdmin(), PATCH(), refuse(), active, activeAdminFilter, adminRequired(), Filter (+8 more)

### Community 39 - "SignupForm"
Cohesion: 0.31
Nodes (7): SignupForm(), bind(), bindText(), handleChange(), handleSubmit(), metadata, SignupPage()

### Community 41 - "tales/[id]/page.tsx"
Cohesion: 0.07
Nodes (57): TaleWithNeighbours, HeaderTitle(), FirstPieces(), FirstPiecesProps, kinds, LoadedPieces(), JsonLd(), CustomEditor (+49 more)

### Community 42 - "Loader.tsx"
Cohesion: 0.06
Nodes (64): getAccount(), AccountSettings(), Section(), SectionProps, HashtagsContainer(), KindBadge(), kindLabels, kindStyles (+56 more)

### Community 43 - "TaleDetail.tsx"
Cohesion: 0.19
Nodes (7): getAllTales(), getTaleById(), TaleDetail(), TaleDetailProps, TalesList(), useGetAllTalesQuery(), useGetTaleByIdQuery()

### Community 44 - "login/route.ts"
Cohesion: 0.32
Nodes (12): findByLogin(), POST(), takeLoginSlot(), tooManyAttempts(), wrongCredentials(), accountAttemptKey(), clearLoginFailures(), clientIp() (+4 more)

### Community 45 - "submissions/route.ts"
Cohesion: 0.21
Nodes (11): KINDS, POST(), tooMany(), AuthorNotice, pieceLimits, refuseForeignChange(), ISubmission, SubmissionKind (+3 more)

### Community 46 - "PieceList"
Cohesion: 0.18
Nodes (6): LinkedEditForm, PieceFormDialog, PieceList(), SearchBar(), SearchBarProps, SearchIcon()

### Community 47 - "FooterLinks.tsx"
Cohesion: 0.19
Nodes (11): Footer(), adminLinks, FooterColumn(), FooterColumnProps, FooterLink, FooterLinks(), guestLinks, guestSiteLinks (+3 more)

### Community 48 - "ThemeContext.tsx"
Cohesion: 0.27
Nodes (8): MuiThemeBridge(), isDark(), onThemeChange(), ThemeContext, ThemeContextType, ThemeProvider(), toggleDarkMode(), useTheme()

### Community 49 - "account/route.ts"
Cohesion: 0.54
Nodes (7): emailTaken(), GET(), isLoginTaken(), PATCH(), refuse(), toUserDetails(), checkAccountEdit()

### Community 50 - "register/route.ts"
Cohesion: 0.57
Nodes (7): conflict(), createFirstAccount(), findTaken(), POST(), toBirthDate(), takeSlot(), checkSignup()

### Community 51 - "useListAddress"
Cohesion: 0.50
Nodes (4): useListAddress(), pageHref(), show(), listSearch()

### Community 52 - "store/index.ts"
Cohesion: 0.50
Nodes (3): AppDispatch, store, ReduxProvider()

### Community 53 - "next.config.ts"
Cohesion: 0.50
Nodes (3): contentSecurityPolicy, nextConfig, securityHeaders

## Knowledge Gaps
- **2 isolated node(s):** `next/core-web-vitals`, `next/typescript`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 263 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `PieceList.tsx`, `LinkedEditForm.tsx`, `SignupForm.tsx`, `index.tsx`, `SubmissionQueue.tsx`, `IconButton`, `Dashboard.tsx`, `dependencies`, `User.ts`, `react`, `notifyAuthor.ts`, `app/layout.tsx`, `TextField.tsx`, `Button`, `Dashboard.tsx`, `PieceFormDialog.tsx`, `auth.ts`, `package.json`, `userAdmin.ts`, `SignupForm`, `tales/[id]/page.tsx`, `Loader.tsx`, `TaleDetail.tsx`, `login/route.ts`, `submissions/route.ts`, `FooterLinks.tsx`, `account/route.ts`, `register/route.ts`, `next.config.ts`, `NavChip.tsx`, `lyrics/page.tsx`?**
  _High betweenness centrality (0.336) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `SubmissionQueue.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06965174129353234 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `PieceList.tsx`, `SignupForm.tsx`, `index.tsx`, `SubmissionQueue.tsx`, `IconButton`, `Dashboard.tsx`, `useExtensions.ts`, `dependencies`, `ConfirmProvider.tsx`, `app/layout.tsx`, `DetailsForm.tsx`, `TextField.tsx`, `Button`, `Dashboard.tsx`, `PieceFormDialog.tsx`, `auth.ts`, `package.json`, `tales/[id]/page.tsx`, `Loader.tsx`, `PieceList`, `FooterLinks.tsx`, `ThemeContext.tsx`, `store/index.ts`, `NavChip.tsx`, `lyrics/page.tsx`?**
  _High betweenness centrality (0.142) - this node is a cross-community bridge._
- **Should `IconButton` be split into smaller, more focused modules?**
  _Cohesion score 0.11746031746031746 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `dependencies` to `index.tsx`, `SubmissionQueue.tsx`, `IconButton`, `useExtensions.ts`, `Tailwind Typography Config`, `app/layout.tsx`, `@tiptap/extension-font-family`, `@tiptap/extension-italic`, `PieceFormDialog.tsx`, `package.json`, `@tiptap/extension-strike`, `@tiptap/extension-task-list`, `@tiptap/extension-table-header`, `@tiptap/extension-code`, `@tiptap/extension-code-block`, `@tiptap/extension-color`, `@tiptap/extension-placeholder`, `@tiptap/extension-gapcursor`, `@tiptap/extension-history`, `@tiptap/extension-horizontal-rule`, `@tiptap/extension-table-cell`, `@tiptap/extension-text-align`, `@tiptap/extension-underline`, `@tiptap/pm`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `useExtensions.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._