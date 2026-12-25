# Graph Report - tales-for-nights  (2026-12-25)

## Corpus Check
- 243 files · ~98,443 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .ttf 1, .ico 1)

## Summary
- 1444 nodes · 4615 edges · 82 communities (57 shown, 25 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 23 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c7e17152`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- lib/reactions.ts
- charm.ts
- PasswordForm.tsx
- lib/comments.ts
- types/index.ts
- IconButton
- ReaderResponses.tsx
- mongoose
- useExtensions.ts
- package.json
- Dev Dependencies and ESLint
- submissions/route.ts
- TaleDetail.tsx
- TypeScript Configuration
- session.ts
- tales/page.tsx
- Quote Card Export
- SignupForm.tsx
- LoginButton.tsx
- Tailwind Typography Config
- npm Scripts
- ActionMenu.tsx
- submissions/route.ts
- next
- Button
- TextField.tsx
- ThemeContext.tsx
- RawItem.tsx
- PieceList.tsx
- backfill-ownership.mjs
- index.tsx
- Loader.tsx
- notifyAuthor.ts
- package.json
- PostCSS Config
- FirstText.tsx
- userAdmin.ts
- StoryVisual.tsx
- SubmitForm.tsx
- app/layout.tsx
- LoadError
- ConfirmProvider.tsx
- ThemeToggle.tsx
- FooterLinks.tsx
- raw.ts
- raw.ts
- RawItem.tsx
- app/page.tsx
- next.config.ts
- LoginForm.tsx
- lib/responses.ts
- SignupForm
- AudioPlayer.tsx
- Dashboard.tsx
- Navbar.tsx
- @tiptap/extension-bullet-list
- @tiptap/extension-gapcursor
- @tiptap/extension-highlight
- authSlice.ts
- Button
- LinkedEditForm
- @tiptap/extension-font-family
- @tiptap/extension-list-item
- lyrics/page.tsx
- @tiptap/extension-code
- @tiptap/extension-code-block
- @tiptap/extension-document
- @tiptap/extension-history
- @tiptap/extension-strike
- @tiptap/extension-subscript
- @tiptap/extension-task-item
- @tiptap/extension-underline
- @tiptap/extension-text-align
- @tiptap/extension-text
- @tiptap/pm
- login/layout.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 99 edges
2. `react` - 76 edges
3. `getActiveUser()` - 65 edges
4. `connectToDatabase()` - 62 edges
5. `Button` - 50 edges
6. `signInRequired()` - 44 edges
7. `useCurrentUser()` - 38 edges
8. `mongoose` - 32 edges
9. `IconButton` - 31 edges
10. `useHydrated()` - 28 edges

## Surprising Connections (you probably didn't know these)
- `ILike` --references--> `PieceKind`  [EXTRACTED]
  app/models/Like.ts → app/types/index.ts
- `proxy()` --calls--> `verifyToken()`  [EXTRACTED]
  proxy.ts → app/lib/jwt.ts
- `proxy()` --calls--> `taleExists()`  [EXTRACTED]
  proxy.ts → app/lib/tales.ts
- `useChangePasswordMutation()` --indirect_call--> `changePassword()`  [INFERRED]
  app/hooks/mutations/useAuthMutation.ts → app/actions/auth.ts
- `SearchBar()` --calls--> `SearchIcon()`  [EXTRACTED]
  app/components/raw/SearchBar.tsx → public/Icons/SearchIcon.tsx

## Import Cycles
- None detected.

## Communities (82 total, 25 thin omitted)

### Community 0 - "lib/reactions.ts"
Cohesion: 0.13
Nodes (33): GET(), GET(), PUT(), refuse(), getCharmsPage(), getPiecesPage(), getRawsPage(), PiecesPageOptions (+25 more)

### Community 1 - "charm.ts"
Cohesion: 0.20
Nodes (19): createCharm(), deleteCharm(), getAllCharms(), getCharmById(), getDeletedCharms(), restoreCharm(), updateCharm(), CharmList() (+11 more)

### Community 2 - "PasswordForm.tsx"
Cohesion: 0.24
Nodes (9): FormError(), emptyForm, FormValues, PasswordForm(), bind(), handleSubmit(), useNotify(), useChangePasswordMutation() (+1 more)

### Community 3 - "lib/comments.ts"
Cohesion: 0.14
Nodes (29): GET(), isId(), pieceIsGone(), POST(), refuse(), change(), fail(), handleSubmit() (+21 more)

### Community 4 - "types/index.ts"
Cohesion: 0.07
Nodes (54): getSubmissions(), reviewSubmission(), createTale(), deleteTale(), getAllTales(), getDeletedTales(), getTaleById(), restoreTale() (+46 more)

### Community 5 - "IconButton"
Cohesion: 0.19
Nodes (19): UserRecycleBin(), CharmRecycleBin(), RawRecycleBin(), TalesRecycleBin(), AppDialog(), AppDialogProps, CustomTooltip(), StyledTooltip (+11 more)

### Community 6 - "ReaderResponses.tsx"
Cohesion: 0.06
Nodes (63): CommentPage, deleteComment(), getComments(), getReplies(), NewComment, pinComment(), postComment(), LikeChange (+55 more)

### Community 7 - "mongoose"
Cohesion: 0.14
Nodes (18): dropStaleModel(), CharmSchema, ICharm, CommentSchema, ILike, LikeSchema, ILoginAttempt, LoginAttemptSchema (+10 more)

### Community 8 - "useExtensions.ts"
Cohesion: 0.05
Nodes (36): columnMinWidth, CustomLinkExtension, CustomSubscript, CustomSuperscript, ReachableTableView, UseExtensionsOptions, @tiptap/core@^3.35.3, @tiptap/extension-blockquote@^3.35.3 (+28 more)

### Community 9 - "package.json"
Cohesion: 0.08
Nodes (25): axios@^1.23.0, date-fns@^4.4.0, @emotion/react@^11.14.0, @emotion/styled@^11.14.1, jsonwebtoken@^9.0.3, react-dom@^19.3.1, @reduxjs/toolkit@^2.17.0, @tiptap/extension-dropcursor@^3.35.3 (+17 more)

### Community 10 - "Dev Dependencies and ESLint"
Cohesion: 0.09
Nodes (22): config, devDependencies, baseline-browser-mapping@^2.11.46, eslint@^9.39.5, eslint-config-next@16.5.3, tailwindcss@^4.3.5, @tailwindcss/postcss@^4.3.5, @types/node@^24.19.5 (+14 more)

### Community 11 - "submissions/route.ts"
Cohesion: 0.14
Nodes (29): POST(), refuse(), findByLogin(), POST(), takeLoginSlot(), tooManyAttempts(), wrongCredentials(), conflict() (+21 more)

### Community 12 - "TaleDetail.tsx"
Cohesion: 0.11
Nodes (24): EditorTextReadOnly(), RichText(), CommentForm(), Comments(), COMMENTS_ID, LoginToComment(), CommentRow(), CommentThread() (+16 more)

### Community 13 - "TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 14 - "session.ts"
Cohesion: 0.15
Nodes (21): POST(), GET(), generateToken(), getSecret(), getTokenFromRequest(), isForeignChange(), JwtPayload, verifyToken() (+13 more)

### Community 15 - "tales/page.tsx"
Cohesion: 0.06
Nodes (68): TaleWithNeighbours, AudioPlayer, HeaderTitle(), HeaderTitleProps, FirstPieces(), FirstPiecesProps, kinds, LoadedPieces() (+60 more)

### Community 16 - "Quote Card Export"
Cohesion: 0.29
Nodes (10): handleDownload(), COLORS, downloadQuoteCard(), QuoteCardData, renderQuoteCard(), buildBodyLines(), slugify(), stripHtml() (+2 more)

### Community 18 - "SignupForm.tsx"
Cohesion: 0.18
Nodes (18): changePassword(), login(), register(), updateAccount(), useLoginMutation(), useRegisterMutation(), useUpdateAccountMutation(), LoginFormData (+10 more)

### Community 19 - "LoginButton.tsx"
Cohesion: 0.21
Nodes (7): AuthProvider(), AuthProviderProps, LogoutButtonProps, AppDispatch, RootState, store, react-redux

### Community 20 - "Tailwind Typography Config"
Cohesion: 0.33
Nodes (5): @mui/system@^9.6.0, @tailwindcss/typography@^0.5.20, @mui/system, @tailwindcss/typography, { typography }

### Community 21 - "npm Scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 22 - "ActionMenu.tsx"
Cohesion: 0.19
Nodes (11): ActionMenuProps, dangerSx, itemSx, MenuAction, CLOSE_MS, DialogTransition, letClicksThrough(), MenuTransition (+3 more)

### Community 23 - "submissions/route.ts"
Cohesion: 0.18
Nodes (14): parsePublishAt(), POST(), PublishStatus, startOfToday(), GET(), KINDS, POST(), tooMany() (+6 more)

### Community 24 - "next"
Cohesion: 0.16
Nodes (38): GET(), PATCH(), DELETE(), PUT(), GET(), POST(), GET(), DELETE() (+30 more)

### Community 25 - "Button"
Cohesion: 0.24
Nodes (15): HashtagsContainer(), KindBadge(), kindLabels, kindStyles, ReviewActions(), send(), SubmissionCard(), SubmissionDrawer() (+7 more)

### Community 26 - "TextField.tsx"
Cohesion: 0.17
Nodes (24): emptyForm, FormValues, DateField(), handleChange(), DateFieldProps, paperSx, toText(), transition (+16 more)

### Community 27 - "ThemeContext.tsx"
Cohesion: 0.17
Nodes (12): endWhenSlow(), isDark(), onThemeChange(), placeSweep(), ThemeContext, ThemeContextType, ThemeProvider(), toggleDarkMode() (+4 more)

### Community 28 - "RawItem.tsx"
Cohesion: 0.27
Nodes (12): RawItem(), DownloadIcon(), DownloadIconProps, Frame(), FrameProps, IconMove, MotionIconProps, PinIcon() (+4 more)

### Community 29 - "PieceList.tsx"
Cohesion: 0.20
Nodes (5): PieceFormDialog, PieceList(), SearchBar(), SearchBarProps, SearchIcon()

### Community 30 - "backfill-ownership.mjs"
Cohesion: 0.29
Nodes (7): backfill(), duplicates(), lower(), main(), missingUserFields(), noOwner, PIECES

### Community 31 - "index.tsx"
Cohesion: 0.16
Nodes (18): EditorMenuControls(), CustomEditor(), CustomEditorProps, EditorTextReadOnly, TabPanel, TabPanelProps, TextEditor, TextEditorProps (+10 more)

### Community 32 - "Loader.tsx"
Cohesion: 0.07
Nodes (50): UserManager(), AuthGuard(), AuthGuardProps, Dashboard(), useDashboardView(), TaleForm(), handleSubmit(), validateForm() (+42 more)

### Community 33 - "notifyAuthor.ts"
Cohesion: 0.19
Nodes (16): getTransporter(), Mail, sendMail(), siteUrl(), AdminNotice, notifyAdminOfSubmission(), sendAdminNotice(), AuthorNotice (+8 more)

### Community 34 - "package.json"
Cohesion: 0.06
Nodes (34): dependencies, @emotion/cache@^11.14.0, framer-motion@^15.0.3, lenis@^1.3.32, lucide-react@^1.96.0, mongoose@^9.13.6, @mui/icons-material@^9.6.0, @mui/x-date-pickers@^9.20.0 (+26 more)

### Community 36 - "FirstText.tsx"
Cohesion: 0.08
Nodes (45): attribute(), BLOCKS, darkStyles, decode(), differences(), drawBlock(), drawBlocks(), drawInline() (+37 more)

### Community 37 - "userAdmin.ts"
Cohesion: 0.17
Nodes (23): emailTaken(), GET(), isLoginTaken(), PATCH(), refuse(), GET(), lastAdmin(), PATCH() (+15 more)

### Community 38 - "StoryVisual.tsx"
Cohesion: 0.09
Nodes (27): navLinks, NavTags(), ScrollToSection, SmoothScrollContext, SmoothScrollProvider(), StoryArt, storyAssets, StoryGlow (+19 more)

### Community 39 - "SubmitForm.tsx"
Cohesion: 0.23
Nodes (9): CustomEditor, FormErrors, Kind, kinds, SubmitForm(), handleSubmit(), validate(), tagOptions (+1 more)

### Community 40 - "app/layout.tsx"
Cohesion: 0.18
Nodes (11): createStyleCollector(), EmotionRegistry(), TanstackProvider(), displaySerif, metadata, NavTags, outfit, RootLayout() (+3 more)

### Community 41 - "LoadError"
Cohesion: 0.19
Nodes (13): getAccount(), AccountSettings(), Section(), SectionProps, DetailsForm(), bind(), bindText(), handleChange() (+5 more)

### Community 42 - "ConfirmProvider.tsx"
Cohesion: 0.14
Nodes (16): ActionPreset, ConfirmActionType, ConfirmDialog(), ConfirmDialogProps, ConfirmTone, PRESETS, TONE_ICON, ConfirmContext (+8 more)

### Community 43 - "ThemeToggle.tsx"
Cohesion: 0.29
Nodes (9): order(), RAYS, starPath(), STARS, SunMoonIcon(), ThemeToggle(), appTheme(), MuiThemeBridge() (+1 more)

### Community 44 - "FooterLinks.tsx"
Cohesion: 0.19
Nodes (11): Footer(), adminLinks, FooterColumn(), FooterColumnProps, FooterLink, FooterLinks(), guestLinks, guestSiteLinks (+3 more)

### Community 45 - "raw.ts"
Cohesion: 0.26
Nodes (10): createRaw(), deleteRaw(), restoreRaw(), updateRaw(), Content(), RawList(), useCreateRawMutation(), useDeleteRawMutation() (+2 more)

### Community 46 - "raw.ts"
Cohesion: 0.22
Nodes (14): getAllRaws(), getDeletedRaws(), getRawById(), LinkedEditFormProps, LinkedEditForm, PieceListProps, words, useGetDeletedRawsQuery() (+6 more)

### Community 47 - "RawItem.tsx"
Cohesion: 0.19
Nodes (14): PieceFormDialogProps, RawItemProps, CommentCount(), commentCountClass, commentCountLabel(), CommentsButton(), CommentsButtonProps, CommentsDialog (+6 more)

### Community 48 - "app/page.tsx"
Cohesion: 0.12
Nodes (18): ChapterProgressRail(), chapters, useScrollToSection(), ChapterBox, curveThrough(), NARROW_STOPS, Point, seededRandom() (+10 more)

### Community 49 - "next.config.ts"
Cohesion: 0.50
Nodes (3): contentSecurityPolicy, nextConfig, securityHeaders

### Community 50 - "LoginForm.tsx"
Cohesion: 0.42
Nodes (8): LoginForm(), handleSubmit(), handleSubmit(), LoginForm, LoginPage(), currentReturnPath(), safeReturnPath(), withReturnPath()

### Community 51 - "lib/responses.ts"
Cohesion: 0.29
Nodes (10): GET(), POST(), refuse(), pieceModels, listResponses(), markResponsesSeen(), pieceTitles(), publicPieceIds() (+2 more)

### Community 52 - "SignupForm"
Cohesion: 0.36
Nodes (6): SignupForm(), bind(), bindText(), handleChange(), metadata, SignupPage()

### Community 53 - "AudioPlayer.tsx"
Cohesion: 0.38
Nodes (4): AudioPlayer(), AudioPlayerProps, IconSwap(), IconSwapProps

### Community 54 - "Dashboard.tsx"
Cohesion: 0.13
Nodes (16): AdminManageCard(), AdminManageCardProps, ManagedItem, ManagedKind, AdminManageSection(), AdminManageSectionProps, kinds, PieceFormDialog (+8 more)

### Community 55 - "Navbar.tsx"
Cohesion: 0.17
Nodes (10): LogoutButton(), accountItemStyle, AccountLink, Navbar(), navLinks, sendLink, UserAvatar(), useFocusTrap() (+2 more)

### Community 59 - "authSlice.ts"
Cohesion: 0.33
Nodes (5): AuthResponseData, authSlice, AuthState, initialState, User

### Community 60 - "Button"
Cohesion: 0.26
Nodes (9): buttonClasses(), ButtonClassOptions, ButtonProps, ButtonSize, ButtonVariant, sizes, variants, LinkButtonProps (+1 more)

### Community 61 - "LinkedEditForm"
Cohesion: 0.40
Nodes (4): LinkedEditForm(), PieceFormDialog(), close(), requestClose()

## Knowledge Gaps
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `lib/reactions.ts`, `lib/comments.ts`, `types/index.ts`, `ReaderResponses.tsx`, `mongoose`, `package.json`, `submissions/route.ts`, `TaleDetail.tsx`, `session.ts`, `tales/page.tsx`, `LoginButton.tsx`, `ActionMenu.tsx`, `submissions/route.ts`, `TextField.tsx`, `index.tsx`, `Loader.tsx`, `notifyAuthor.ts`, `package.json`, `FirstText.tsx`, `userAdmin.ts`, `StoryVisual.tsx`, `SubmitForm.tsx`, `app/layout.tsx`, `FooterLinks.tsx`, `raw.ts`, `RawItem.tsx`, `next.config.ts`, `LoginForm.tsx`, `lib/responses.ts`, `SignupForm`, `Dashboard.tsx`, `Navbar.tsx`, `Button`, `lyrics/page.tsx`, `login/layout.tsx`?**
  _High betweenness centrality (0.308) - this node is a cross-community bridge._
- **Should `lib/reactions.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12955465587044535 - nodes in this community are weakly interconnected._
- **Why does `react` connect `TextField.tsx` to `PasswordForm.tsx`, `lib/comments.ts`, `types/index.ts`, `IconButton`, `ReaderResponses.tsx`, `useExtensions.ts`, `package.json`, `TaleDetail.tsx`, `tales/page.tsx`, `LoginButton.tsx`, `ActionMenu.tsx`, `Button`, `ThemeContext.tsx`, `RawItem.tsx`, `PieceList.tsx`, `index.tsx`, `Loader.tsx`, `package.json`, `FirstText.tsx`, `StoryVisual.tsx`, `SubmitForm.tsx`, `app/layout.tsx`, `ConfirmProvider.tsx`, `ThemeToggle.tsx`, `raw.ts`, `RawItem.tsx`, `app/page.tsx`, `LoginForm.tsx`, `AudioPlayer.tsx`, `Dashboard.tsx`, `Navbar.tsx`, `Button`?**
  _High betweenness centrality (0.143) - this node is a cross-community bridge._
- **Should `lib/comments.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14015151515151514 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `package.json` to `useExtensions.ts`, `package.json`, `Tailwind Typography Config`, `index.tsx`, `FirstText.tsx`, `@tiptap/extension-bullet-list`, `@tiptap/extension-gapcursor`, `@tiptap/extension-highlight`, `@tiptap/extension-font-family`, `@tiptap/extension-list-item`, `@tiptap/extension-code`, `@tiptap/extension-code-block`, `@tiptap/extension-document`, `@tiptap/extension-history`, `@tiptap/extension-strike`, `@tiptap/extension-subscript`, `@tiptap/extension-task-item`, `@tiptap/extension-underline`, `@tiptap/extension-text-align`, `@tiptap/extension-text`, `@tiptap/pm`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `types/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06649616368286446 - nodes in this community are weakly interconnected._
- **Should `ReaderResponses.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.056150600454397924 - nodes in this community are weakly interconnected._