# Graph Report - tales-for-nights  (2026-12-23)

## Corpus Check
- 202 files · ~71,877 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .ico 1)

## Summary
- 1142 nodes · 3509 edges · 69 communities (45 shown, 24 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e6381714`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- TaleDetail.tsx
- LinkedEditForm.tsx
- SignupForm.tsx
- index.tsx
- SubmissionQueue.tsx
- IconButton
- mongoose
- useCurrentUser
- useExtensions.ts
- dependencies
- Dev Dependencies and ESLint
- login/route.ts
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
- visibility.ts
- Button
- charm/route.ts
- backfill-ownership.mjs
- Dashboard.tsx
- TaleForm.tsx
- PasswordField.tsx
- package.json
- PostCSS Config
- @tiptap/extension-strike
- userAdmin.ts
- @tiptap/extension-task-list
- SignupForm
- proxy.ts
- tales/[id]/page.tsx
- Loader.tsx
- DetailsForm
- login/layout.tsx
- session.ts
- PieceList.tsx
- FooterLinks.tsx
- ThemeContext.tsx
- @tiptap/core
- @tiptap/extension-bullet-list
- @tiptap/extension-document
- @tiptap/extension-dropcursor
- next.config.ts
- @tiptap/extension-ordered-list
- @tiptap/extension-subscript
- @tiptap/extension-table-row
- @tiptap/extension-code
- @tiptap/extension-code-block
- @tiptap/extension-text-style
- @tiptap/extension-gapcursor
- @tiptap/extension-horizontal-rule
- @tiptap/extension-text-align
- @tiptap/pm

## God Nodes (most connected - your core abstractions)
1. `next` - 85 edges
2. `react` - 73 edges
3. `getActiveUser()` - 52 edges
4. `connectToDatabase()` - 51 edges
5. `Button` - 42 edges
6. `signInRequired()` - 36 edges
7. `IconButton` - 31 edges
8. `useCurrentUser()` - 31 edges
9. `lucide-react` - 29 edges
10. `CustomTooltip()` - 28 edges

## Surprising Connections (you probably didn't know these)
- `proxy()` --calls--> `verifyToken()`  [EXTRACTED]
  proxy.ts → app/lib/jwt.ts
- `send()` --calls--> `isDateText()`  [EXTRACTED]
  app/components/admin/SubmissionQueue.tsx → app/utils/dateText.ts
- `proxy()` --calls--> `taleExists()`  [EXTRACTED]
  proxy.ts → app/lib/tales.ts
- `useChangePasswordMutation()` --indirect_call--> `changePassword()`  [INFERRED]
  app/hooks/mutations/useAuthMutation.ts → app/actions/auth.ts
- `SearchBar()` --calls--> `SearchIcon()`  [EXTRACTED]
  app/components/raw/SearchBar.tsx → public/Icons/SearchIcon.tsx

## Import Cycles
- None detected.

## Communities (69 total, 24 thin omitted)

### Community 0 - "TaleDetail.tsx"
Cohesion: 0.21
Nodes (14): EditorTextReadOnly(), RichText(), useExtensions(), RawItem(), TaleDetail(), TaleDetailProps, LocalDate(), LocalDateProps (+6 more)

### Community 1 - "LinkedEditForm.tsx"
Cohesion: 0.15
Nodes (21): createRaw(), deleteRaw(), getAllRaws(), getDeletedRaws(), getRawById(), restoreRaw(), updateRaw(), LinkedEditForm() (+13 more)

### Community 2 - "SignupForm.tsx"
Cohesion: 0.18
Nodes (11): emptyForm, FormValues, CustomEditor, FormErrors, Kind, kinds, SubmitForm(), handleSubmit() (+3 more)

### Community 3 - "index.tsx"
Cohesion: 0.17
Nodes (16): EditorMenuControls(), CustomEditor(), CustomEditorProps, EditorTextReadOnly, TabPanel, TabPanelProps, TextEditor, TextEditorProps (+8 more)

### Community 4 - "SubmissionQueue.tsx"
Cohesion: 0.06
Nodes (60): AuthResponseData, changePassword(), getAccount(), getSubmissions(), reviewSubmission(), getUser(), getUsers(), updateUser() (+52 more)

### Community 5 - "IconButton"
Cohesion: 0.17
Nodes (20): UserRecycleBin(), CharmRecycleBin(), ThemeToggle(), RawRecycleBin(), TalesRecycleBin(), AppDialog(), CustomTooltip(), StyledTooltip (+12 more)

### Community 6 - "mongoose"
Cohesion: 0.15
Nodes (18): parsePublishAt(), POST(), PublishStatus, startOfToday(), dropStaleModel(), CharmSchema, ICharm, ILoginAttempt (+10 more)

### Community 7 - "useCurrentUser"
Cohesion: 0.26
Nodes (8): TaleCard(), TaleCardProps, useCurrentUser(), LoginForm, LoginPage(), Tale, hiddenLabel(), Publishable

### Community 8 - "useExtensions.ts"
Cohesion: 0.05
Nodes (35): CustomLinkExtension, CustomSubscript, CustomSuperscript, ReachableTableView, UseExtensionsOptions, @tiptap/extension-blockquote@^3.35.3, @tiptap/extension-bold@^3.35.3, @tiptap/extension-color@^3.35.3 (+27 more)

### Community 9 - "dependencies"
Cohesion: 0.06
Nodes (33): dependencies, axios@^1.23.0, date-fns@^4.4.0, @emotion/cache@^11.14.0, @emotion/styled@^11.14.1, framer-motion@^15.0.3, jsonwebtoken@^9.0.3, lucide-react@^1.96.0 (+25 more)

### Community 10 - "Dev Dependencies and ESLint"
Cohesion: 0.08
Nodes (24): config, devDependencies, baseline-browser-mapping@^2.11.46, eslint@^9.39.5, eslint-config-next@16.5.3, tailwindcss@^4.3.5, @tailwindcss/postcss@^4.3.5, @types/node@^24.19.5 (+16 more)

### Community 11 - "login/route.ts"
Cohesion: 0.13
Nodes (34): POST(), refuse(), emailTaken(), GET(), isLoginTaken(), PATCH(), refuse(), findByLogin() (+26 more)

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
Cohesion: 0.07
Nodes (21): LogoutButton(), LogoutButtonProps, Navbar(), navLinks, UserAvatar(), NavChipProps, ActionMenuProps, dangerSx (+13 more)

### Community 16 - "Quote Card Export"
Cohesion: 0.29
Nodes (10): handleDownload(), COLORS, downloadQuoteCard(), QuoteCardData, renderQuoteCard(), buildBodyLines(), slugify(), stripHtml() (+2 more)

### Community 18 - "notifyAuthor.ts"
Cohesion: 0.13
Nodes (20): getTransporter(), Mail, sendMail(), siteUrl(), AdminNotice, notifyAdminOfSubmission(), sendAdminNotice(), AuthorNotice (+12 more)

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
Cohesion: 0.09
Nodes (20): AuthGuardProps, AuthProvider(), AuthProviderProps, navLinks, NavTags(), LazyLoader(), createStyleCollector(), EmotionRegistry() (+12 more)

### Community 23 - "DetailsForm.tsx"
Cohesion: 0.24
Nodes (9): FormError(), emptyForm, FormValues, PasswordForm(), bind(), handleSubmit(), useNotify(), useChangePasswordMutation() (+1 more)

### Community 24 - "next"
Cohesion: 0.26
Nodes (23): GET(), PATCH(), DELETE(), GET(), PUT(), GET(), PATCH(), DELETE() (+15 more)

### Community 25 - "signupRules.ts"
Cohesion: 0.18
Nodes (16): fromDateText(), isDateText(), pad(), toDateText(), AccountErrors, AccountValues, Body, checkAccountEdit() (+8 more)

### Community 26 - "TextField.tsx"
Cohesion: 0.19
Nodes (17): DateField(), handleChange(), DateFieldProps, paperSx, toText(), fieldAria(), FieldNote, FormField() (+9 more)

### Community 27 - "visibility.ts"
Cohesion: 0.21
Nodes (19): getPiecesPage(), getRawsPage(), PiecesPageOptions, ActiveUser, getTalesPage(), getTaleWithNeighbours(), TalesPageOptions, displayName() (+11 more)

### Community 28 - "Button"
Cohesion: 0.20
Nodes (13): buttonClasses(), ButtonClassOptions, ButtonProps, ButtonSize, ButtonVariant, sizes, variants, LinkButton() (+5 more)

### Community 29 - "charm/route.ts"
Cohesion: 0.23
Nodes (15): GET(), POST(), GET(), POST(), GET(), POST(), newPieceFields(), isTagList() (+7 more)

### Community 30 - "backfill-ownership.mjs"
Cohesion: 0.29
Nodes (7): backfill(), duplicates(), lower(), main(), missingUserFields(), noOwner, PIECES

### Community 31 - "Dashboard.tsx"
Cohesion: 0.19
Nodes (11): ManagedItem, ManagedKind, AdminManageSection(), AdminManageSectionProps, kinds, PieceFormDialog, ContentProps, kinds (+3 more)

### Community 32 - "TaleForm.tsx"
Cohesion: 0.08
Nodes (38): createTale(), deleteTale(), getAllTales(), getDeletedTales(), getTaleById(), restoreTale(), TaleWithNeighbours, updateTale() (+30 more)

### Community 33 - "PasswordField.tsx"
Cohesion: 0.16
Nodes (13): login(), register(), updateAccount(), LoginForm(), AudioPlayer(), AudioPlayerProps, IconSwap(), IconSwapProps (+5 more)

### Community 34 - "package.json"
Cohesion: 0.08
Nodes (25): @emotion/react@^11.14.0, @mui/icons-material@^9.6.0, @mui/x-date-pickers@^9.20.0, nodemailer@^11.1.0, react-international-phone@^4.8.0, @reduxjs/toolkit@^2.17.0, @tanstack/react-query-devtools@^5.108.9, @tiptap/extension-link@^3.35.3 (+17 more)

### Community 37 - "userAdmin.ts"
Cohesion: 0.21
Nodes (18): GET(), lastAdmin(), PATCH(), refuse(), GET(), active, activeAdminFilter, adminRequired() (+10 more)

### Community 39 - "SignupForm"
Cohesion: 0.31
Nodes (7): SignupForm(), bind(), bindText(), handleChange(), handleSubmit(), metadata, SignupPage()

### Community 40 - "proxy.ts"
Cohesion: 0.36
Nodes (7): taleExists(), ADMIN_PATHS, config, isUnder(), newAdminPath(), proxy(), taleId()

### Community 41 - "tales/[id]/page.tsx"
Cohesion: 0.08
Nodes (53): AudioPlayer, HeaderTitle(), HeaderTitleProps, FirstPieces(), FirstPiecesProps, kinds, LoadedPieces(), JsonLd() (+45 more)

### Community 42 - "Loader.tsx"
Cohesion: 0.08
Nodes (47): AccountSettings(), Section(), AuthGuard(), Dashboard(), useDashboardView(), CustomEditor, EditorTextReadOnly, TabPanel() (+39 more)

### Community 43 - "DetailsForm"
Cohesion: 0.43
Nodes (6): DetailsForm(), bind(), bindText(), handleChange(), handleSubmit(), toValues()

### Community 45 - "session.ts"
Cohesion: 0.17
Nodes (19): POST(), GET(), GET(), KINDS, POST(), tooMany(), generateToken(), getSecret() (+11 more)

### Community 46 - "PieceList.tsx"
Cohesion: 0.09
Nodes (20): SectionProps, UserManager(), PieceFormDialog, PieceList(), PieceListProps, words, SearchBar(), SearchBarProps (+12 more)

### Community 47 - "FooterLinks.tsx"
Cohesion: 0.19
Nodes (11): Footer(), adminLinks, FooterColumn(), FooterColumnProps, FooterLink, FooterLinks(), guestLinks, guestSiteLinks (+3 more)

### Community 48 - "ThemeContext.tsx"
Cohesion: 0.20
Nodes (9): MuiThemeBridge(), isDark(), onThemeChange(), ThemeContext, ThemeContextType, ThemeProvider(), toggleDarkMode(), useTheme() (+1 more)

### Community 53 - "next.config.ts"
Cohesion: 0.50
Nodes (3): contentSecurityPolicy, nextConfig, securityHeaders

## Knowledge Gaps
- **2 isolated node(s):** `next/core-web-vitals`, `next/typescript`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 264 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `TaleDetail.tsx`, `LinkedEditForm.tsx`, `SignupForm.tsx`, `index.tsx`, `mongoose`, `useCurrentUser`, `dependencies`, `login/route.ts`, `react`, `notifyAuthor.ts`, `app/layout.tsx`, `Button`, `charm/route.ts`, `Dashboard.tsx`, `TaleForm.tsx`, `PasswordField.tsx`, `package.json`, `userAdmin.ts`, `SignupForm`, `proxy.ts`, `tales/[id]/page.tsx`, `Loader.tsx`, `login/layout.tsx`, `session.ts`, `PieceList.tsx`, `FooterLinks.tsx`, `next.config.ts`?**
  _High betweenness centrality (0.309) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `SubmissionQueue.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06199285946121389 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `TaleDetail.tsx`, `SignupForm.tsx`, `index.tsx`, `SubmissionQueue.tsx`, `IconButton`, `useCurrentUser`, `useExtensions.ts`, `dependencies`, `ConfirmProvider.tsx`, `app/layout.tsx`, `DetailsForm.tsx`, `TextField.tsx`, `Button`, `Dashboard.tsx`, `TaleForm.tsx`, `PasswordField.tsx`, `package.json`, `tales/[id]/page.tsx`, `Loader.tsx`, `PieceList.tsx`, `FooterLinks.tsx`, `ThemeContext.tsx`?**
  _High betweenness centrality (0.150) - this node is a cross-community bridge._
- **Should `useExtensions.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._
- **Why does `mongoose` connect `mongoose` to `dependencies`, `login/route.ts`, `notifyAuthor.ts`, `next`, `visibility.ts`, `backfill-ownership.mjs`, `package.json`, `userAdmin.ts`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._