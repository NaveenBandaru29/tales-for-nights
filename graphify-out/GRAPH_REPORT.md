# Graph Report - tales-for-nights  (2026-12-24)

## Corpus Check
- 205 files · ~77,792 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .ico 1)

## Summary
- 1193 nodes · 3642 edges · 76 communities (50 shown, 26 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ca8b929f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tales/[id]/page.tsx
- @tanstack/react-query
- SubmitForm.tsx
- index.tsx
- SubmissionQueue.tsx
- IconButton
- raw.ts
- mongoose
- useExtensions.ts
- dependencies
- Dev Dependencies and ESLint
- submissions/route.ts
- Navbar.tsx
- TypeScript Configuration
- jwt.ts
- Navbar.tsx
- Quote Card Export
- signupRules.ts
- submissions/route.ts
- Tailwind Typography Config
- npm Scripts
- mui-tiptap
- DetailsForm.tsx
- next
- DateField.tsx
- TextField.tsx
- PieceList.tsx
- LinkButton
- PieceFormDialog.tsx
- backfill-ownership.mjs
- Dashboard.tsx
- Loader.tsx
- notifyAuthor.ts
- package.json
- PostCSS Config
- charm/route.ts
- userAdmin.ts
- TaleDetail.tsx
- SignupForm.tsx
- app/layout.tsx
- tales/[id]/page.tsx
- LinkedEditForm.tsx
- TalesList.tsx
- toggleDarkMode
- useListAddress
- signupRules.ts
- proxy.ts
- app/page.tsx
- next.config.ts
- SignupForm
- LazyLoader
- @tiptap/extension-code-block
- @tiptap/extension-color
- @tiptap/extension-highlight
- @tiptap/core
- @tiptap/extension-blockquote
- @tiptap/extension-hard-break
- FooterLinks.tsx
- @tiptap/extension-code
- react
- @tiptap/extension-gapcursor
- @tiptap/extension-history
- @tiptap/extension-list-item
- @tiptap/extension-subscript
- @tiptap/extension-superscript
- @tiptap/extension-text-style
- @tiptap/pm
- @tiptap/extension-task-item
- @tiptap/extension-text
- @tiptap/extension-underline

## God Nodes (most connected - your core abstractions)
1. `next` - 85 edges
2. `react` - 64 edges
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
- `SearchBar()` --calls--> `SearchIcon()`  [EXTRACTED]
  app/components/raw/SearchBar.tsx → public/Icons/SearchIcon.tsx
- `DateFieldProps` --inherits--> `FieldNote`  [EXTRACTED]
  app/components/ui/DateField.tsx → app/components/ui/FormField.tsx
- `proxy()` --calls--> `taleExists()`  [EXTRACTED]
  proxy.ts → app/lib/tales.ts
- `AboutPage()` --calls--> `LinkButton()`  [EXTRACTED]
  app/(routes)/about/page.tsx → app/components/ui/LinkButton.tsx

## Import Cycles
- None detected.

## Communities (76 total, 26 thin omitted)

### Community 0 - "tales/[id]/page.tsx"
Cohesion: 0.17
Nodes (20): clip(), clipHtml(), pageMetadata(), PageSeo, publisher, SHARE_IMAGE, SITE_NAME, SITE_TITLE (+12 more)

### Community 1 - "@tanstack/react-query"
Cohesion: 0.18
Nodes (19): createCharm(), deleteCharm(), getAllCharms(), getDeletedCharms(), restoreCharm(), updateCharm(), CharmList(), Content() (+11 more)

### Community 2 - "SubmitForm.tsx"
Cohesion: 0.24
Nodes (8): CustomEditor, FormErrors, Kind, kinds, SubmitForm(), handleSubmit(), validate(), tagOptions

### Community 3 - "index.tsx"
Cohesion: 0.06
Nodes (40): EditorMenuControls(), RichText(), CustomEditor(), CustomEditorProps, EditorTextReadOnly, TabPanel, TabPanelProps, TextEditor (+32 more)

### Community 4 - "SubmissionQueue.tsx"
Cohesion: 0.05
Nodes (64): getSubmissions(), reviewSubmission(), createTale(), deleteTale(), restoreTale(), TaleWithNeighbours, updateTale(), getUser() (+56 more)

### Community 5 - "IconButton"
Cohesion: 0.21
Nodes (17): UserRecycleBin(), CharmRecycleBin(), RawRecycleBin(), TalesRecycleBin(), CustomTooltip(), StyledTooltip, IconButton, IconButtonProps (+9 more)

### Community 6 - "raw.ts"
Cohesion: 0.21
Nodes (17): createRaw(), deleteRaw(), getAllRaws(), getDeletedRaws(), getRawById(), restoreRaw(), updateRaw(), RawList() (+9 more)

### Community 7 - "mongoose"
Cohesion: 0.11
Nodes (28): getPiecesPage(), PiecesPageOptions, ActiveUser, dropStaleModel(), TalesPageOptions, displayName(), ENTITIES, Filter (+20 more)

### Community 8 - "useExtensions.ts"
Cohesion: 0.06
Nodes (33): CustomLinkExtension, CustomSubscript, CustomSuperscript, ReachableTableView, UseExtensionsOptions, @tiptap/extension-bold@^3.35.3, @tiptap/extension-bullet-list@^3.35.3, @tiptap/extension-document@^3.35.3 (+25 more)

### Community 9 - "dependencies"
Cohesion: 0.06
Nodes (32): dependencies, axios@^1.23.0, date-fns@^4.4.0, @emotion/react@^11.14.0, @emotion/styled@^11.14.1, framer-motion@^15.0.3, lucide-react@^1.96.0, mongoose@^9.13.6 (+24 more)

### Community 10 - "Dev Dependencies and ESLint"
Cohesion: 0.09
Nodes (22): config, devDependencies, baseline-browser-mapping@^2.11.46, eslint@^9.39.5, eslint-config-next@16.5.3, tailwindcss@^4.3.5, @tailwindcss/postcss@^4.3.5, @types/node@^24.19.5 (+14 more)

### Community 11 - "submissions/route.ts"
Cohesion: 0.14
Nodes (29): POST(), refuse(), findByLogin(), POST(), takeLoginSlot(), tooManyAttempts(), wrongCredentials(), conflict() (+21 more)

### Community 12 - "Navbar.tsx"
Cohesion: 0.09
Nodes (24): accountItemStyle, AccountLink, guestLinks, navLinks, navLinks, NavTags(), ScrollToSection, SmoothScrollContext (+16 more)

### Community 13 - "TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 14 - "jwt.ts"
Cohesion: 0.22
Nodes (14): POST(), GET(), generateToken(), getSecret(), getTokenFromRequest(), isForeignChange(), JwtPayload, verifyToken() (+6 more)

### Community 15 - "Navbar.tsx"
Cohesion: 0.19
Nodes (9): LogoutButton(), Navbar(), UserAvatar(), order(), RAYS, starPath(), STARS, SunMoonIcon() (+1 more)

### Community 16 - "Quote Card Export"
Cohesion: 0.29
Nodes (10): handleDownload(), COLORS, downloadQuoteCard(), QuoteCardData, renderQuoteCard(), buildBodyLines(), slugify(), stripHtml() (+2 more)

### Community 18 - "signupRules.ts"
Cohesion: 0.17
Nodes (16): AuthResponseData, changePassword(), login(), register(), updateAccount(), useChangePasswordMutation(), useLoginMutation(), useRegisterMutation() (+8 more)

### Community 19 - "submissions/route.ts"
Cohesion: 0.18
Nodes (14): parsePublishAt(), POST(), PublishStatus, startOfToday(), GET(), KINDS, POST(), tooMany() (+6 more)

### Community 20 - "Tailwind Typography Config"
Cohesion: 0.33
Nodes (5): @mui/system@^9.6.0, @tailwindcss/typography@^0.5.20, @mui/system, @tailwindcss/typography, { typography }

### Community 21 - "npm Scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 23 - "DetailsForm.tsx"
Cohesion: 0.29
Nodes (8): DetailsForm(), bind(), bindText(), handleChange(), handleSubmit(), toValues(), FormError(), UserDetails

### Community 24 - "next"
Cohesion: 0.23
Nodes (25): GET(), PATCH(), DELETE(), GET(), PUT(), GET(), PATCH(), DELETE() (+17 more)

### Community 25 - "DateField.tsx"
Cohesion: 0.20
Nodes (13): ReviewActions(), send(), DateField(), handleChange(), DateFieldProps, paperSx, toText(), transition (+5 more)

### Community 26 - "TextField.tsx"
Cohesion: 0.24
Nodes (15): LoginForm(), fieldAria(), FieldNote, FormField(), FormFieldProps, PasswordField(), PasswordFieldProps, PhoneField() (+7 more)

### Community 27 - "PieceList.tsx"
Cohesion: 0.20
Nodes (6): PieceFormDialog, PieceList(), words, SearchBar(), SearchBarProps, SearchIcon()

### Community 28 - "LinkButton"
Cohesion: 0.25
Nodes (10): buttonClasses(), ButtonSize, ButtonVariant, LinkButton(), LinkButtonProps, Error(), metadata, NotFound() (+2 more)

### Community 29 - "PieceFormDialog.tsx"
Cohesion: 0.18
Nodes (15): CustomEditor, PieceForm(), handleSubmit(), PieceFormDialogProps, PieceFormProps, tagOptions, toOption(), RawItemProps (+7 more)

### Community 30 - "backfill-ownership.mjs"
Cohesion: 0.29
Nodes (7): backfill(), duplicates(), lower(), main(), missingUserFields(), noOwner, PIECES

### Community 31 - "Dashboard.tsx"
Cohesion: 0.16
Nodes (15): AdminManageCard(), AdminManageCardProps, excerpt(), ManagedItem, ManagedKind, AdminManageSection(), AdminManageSectionProps, kinds (+7 more)

### Community 32 - "Loader.tsx"
Cohesion: 0.07
Nodes (47): getAccount(), AccountSettings(), Section(), SectionProps, AuthGuard(), AuthGuardProps, Dashboard(), useDashboardView() (+39 more)

### Community 33 - "notifyAuthor.ts"
Cohesion: 0.19
Nodes (16): getTransporter(), Mail, sendMail(), siteUrl(), AdminNotice, notifyAdminOfSubmission(), sendAdminNotice(), AuthorNotice (+8 more)

### Community 34 - "package.json"
Cohesion: 0.08
Nodes (25): @emotion/cache@^11.14.0, jsonwebtoken@^9.0.3, lenis@^1.3.32, @mui/icons-material@^9.6.0, @mui/x-date-pickers@^9.20.0, nodemailer@^11.1.0, @tiptap/extension-font-family@^3.35.3, @tiptap/extension-table-row@^3.35.3 (+17 more)

### Community 36 - "charm/route.ts"
Cohesion: 0.14
Nodes (20): GET(), POST(), GET(), POST(), GET(), POST(), newPieceFields(), isTagList() (+12 more)

### Community 37 - "userAdmin.ts"
Cohesion: 0.16
Nodes (24): emailTaken(), GET(), isLoginTaken(), PATCH(), refuse(), GET(), lastAdmin(), PATCH() (+16 more)

### Community 38 - "TaleDetail.tsx"
Cohesion: 0.29
Nodes (11): EditorTextReadOnly(), RawItem(), TaleDetail(), TaleDetailProps, LocalDate(), LocalDateProps, QuoteCardButton(), QuoteCardButtonProps (+3 more)

### Community 39 - "SignupForm.tsx"
Cohesion: 0.21
Nodes (8): emptyForm, FormValues, PasswordForm(), bind(), handleSubmit(), emptyForm, FormValues, focusFirstError()

### Community 40 - "app/layout.tsx"
Cohesion: 0.13
Nodes (17): ConfirmDialog(), ConfirmProvider(), createStyleCollector(), EmotionRegistry(), MuiThemeBridge(), TanstackProvider(), useTheme(), displaySerif (+9 more)

### Community 41 - "tales/[id]/page.tsx"
Cohesion: 0.13
Nodes (31): AudioPlayer, HeaderTitle(), HeaderTitleProps, FirstPieces(), FirstPiecesProps, kinds, LoadedPieces(), JsonLd() (+23 more)

### Community 42 - "LinkedEditForm.tsx"
Cohesion: 0.24
Nodes (8): getCharmById(), LinkedEditForm(), LinkedEditFormProps, PieceFormDialog(), close(), requestClose(), LinkedEditForm, useGetCharmByIdQuery()

### Community 43 - "TalesList.tsx"
Cohesion: 0.17
Nodes (11): getAllTales(), getDeletedTales(), getTaleById(), TaleCard(), TaleCardProps, TalesList(), useGetAllTalesQuery(), useGetDeletedTalesQuery() (+3 more)

### Community 44 - "toggleDarkMode"
Cohesion: 0.21
Nodes (11): isDark(), onThemeChange(), placeSweep(), ThemeContext, ThemeContextType, ThemeProvider(), toggleDarkMode(), allowFades() (+3 more)

### Community 45 - "useListAddress"
Cohesion: 0.33
Nodes (7): PieceListProps, useListAddress(), pageHref(), show(), ListQuery, listQuery(), listSearch()

### Community 46 - "signupRules.ts"
Cohesion: 0.29
Nodes (9): AccountErrors, Body, checkAccountValues(), checkSignup(), Errors, firstBirthDate, isPastDate(), SignupErrors (+1 more)

### Community 47 - "proxy.ts"
Cohesion: 0.36
Nodes (7): taleExists(), ADMIN_PATHS, config, isUnder(), newAdminPath(), proxy(), taleId()

### Community 48 - "app/page.tsx"
Cohesion: 0.07
Nodes (32): ChapterProgressRail(), chapters, useScrollToSection(), ChapterBox, curveThrough(), NARROW_STOPS, Point, seededRandom() (+24 more)

### Community 49 - "next.config.ts"
Cohesion: 0.50
Nodes (3): contentSecurityPolicy, nextConfig, securityHeaders

### Community 50 - "SignupForm"
Cohesion: 0.31
Nodes (7): SignupForm(), bind(), bindText(), handleChange(), handleSubmit(), metadata, SignupPage()

### Community 58 - "FooterLinks.tsx"
Cohesion: 0.19
Nodes (11): Footer(), adminLinks, FooterColumn(), FooterColumnProps, FooterLink, FooterLinks(), guestLinks, guestSiteLinks (+3 more)

### Community 60 - "react"
Cohesion: 0.13
Nodes (14): AuthProvider(), AuthProviderProps, LogoutButtonProps, AudioPlayer(), AudioPlayerProps, Button, ButtonClassOptions, ButtonProps (+6 more)

## Knowledge Gaps
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `charm/route.ts` to `tales/[id]/page.tsx`, `SubmitForm.tsx`, `index.tsx`, `SubmissionQueue.tsx`, `mongoose`, `dependencies`, `submissions/route.ts`, `Navbar.tsx`, `jwt.ts`, `submissions/route.ts`, `next`, `TextField.tsx`, `PieceList.tsx`, `LinkButton`, `PieceFormDialog.tsx`, `Dashboard.tsx`, `Loader.tsx`, `notifyAuthor.ts`, `package.json`, `userAdmin.ts`, `TaleDetail.tsx`, `SignupForm.tsx`, `app/layout.tsx`, `tales/[id]/page.tsx`, `LinkedEditForm.tsx`, `TalesList.tsx`, `useListAddress`, `proxy.ts`, `app/page.tsx`, `next.config.ts`, `SignupForm`, `FooterLinks.tsx`, `react`?**
  _High betweenness centrality (0.295) - this node is a cross-community bridge._
- **Should `index.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.059506531204644414 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `tales/[id]/page.tsx`, `SubmitForm.tsx`, `index.tsx`, `SubmissionQueue.tsx`, `IconButton`, `useExtensions.ts`, `dependencies`, `Navbar.tsx`, `Navbar.tsx`, `DetailsForm.tsx`, `DateField.tsx`, `TextField.tsx`, `PieceList.tsx`, `LinkButton`, `PieceFormDialog.tsx`, `Dashboard.tsx`, `Loader.tsx`, `package.json`, `TaleDetail.tsx`, `SignupForm.tsx`, `app/layout.tsx`, `tales/[id]/page.tsx`, `TalesList.tsx`, `toggleDarkMode`, `useListAddress`, `app/page.tsx`?**
  _High betweenness centrality (0.179) - this node is a cross-community bridge._
- **Should `SubmissionQueue.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05389876880984952 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `dependencies` to `index.tsx`, `useExtensions.ts`, `Tailwind Typography Config`, `mui-tiptap`, `PieceFormDialog.tsx`, `package.json`, `app/layout.tsx`, `@tiptap/extension-code-block`, `@tiptap/extension-color`, `@tiptap/extension-highlight`, `@tiptap/core`, `@tiptap/extension-blockquote`, `@tiptap/extension-hard-break`, `@tiptap/extension-code`, `@tiptap/extension-gapcursor`, `@tiptap/extension-history`, `@tiptap/extension-list-item`, `@tiptap/extension-subscript`, `@tiptap/extension-superscript`, `@tiptap/extension-text-style`, `@tiptap/pm`, `@tiptap/extension-task-item`, `@tiptap/extension-text`, `@tiptap/extension-underline`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `mongoose` be split into smaller, more focused modules?**
  _Cohesion score 0.11411411411411411 - nodes in this community are weakly interconnected._
- **Should `useExtensions.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._