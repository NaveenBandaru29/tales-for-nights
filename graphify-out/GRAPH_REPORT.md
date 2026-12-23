# Graph Report - tales-for-nights  (2026-12-23)

## Corpus Check
- 140 files · ~42,521 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .ico 1)

## Summary
- 766 nodes · 1936 edges · 36 communities (22 shown, 14 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c0075286`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Public UI and Admin Components
- API Routes and Server Data
- Client Data Hooks and Actions
- App Shell, Auth and Theme
- Editor and Content Forms
- Page Layouts and Section Pages
- Charms Feature
- Package Manifest and Runtime Deps
- Tiptap Extensions
- Core Framework Dependencies
- Dev Dependencies and ESLint
- Admin Login and Rate Limiting
- Raw List and Search
- TypeScript Configuration
- Admin Tale Pages and Review Queue
- Public Submission Form
- Quote Card Export
- Stray Fix Script
- Tale Detail Page
- ESLint Configuration
- Tailwind Typography Config
- npm Scripts
- Sitemap Generation
- Pin Icon
- MUI Icons Dependency
- Tiptap Bold Dependency
- Tiptap Document Dependency
- Tiptap Dropcursor Dependency
- Tiptap Gapcursor Dependency
- Tiptap Italic Dependency
- Tiptap Ordered List Dependency
- Tiptap Placeholder Dependency
- Tiptap Superscript Dependency
- Tiptap Table Cell Dependency
- Tiptap Underline Dependency
- PostCSS Config

## God Nodes (most connected - your core abstractions)
1. `next` - 65 edges
2. `react` - 55 edges
3. `connectToDatabase()` - 43 edges
4. `isAdmin()` - 35 edges
5. `Button` - 30 edges
6. `CustomTooltip()` - 26 edges
7. `IconButton` - 25 edges
8. `lucide-react` - 25 edges
9. `CharmList()` - 23 edges
10. `RawList()` - 22 edges

## Surprising Connections (you probably didn't know these)
- `verifyToken()` --calls--> `proxy()`  [EXTRACTED]
  app/lib/jwt.ts → proxy.ts
- `SearchBar()` --calls--> `SearchIcon()`  [EXTRACTED]
  app/components/raw/SearchBar.tsx → public/Icons/SearchIcon.tsx
- `RawEditFormProps` --references--> `Raw`  [EXTRACTED]
  app/components/raw/RawEditForm.tsx → app/types/Raw.ts
- `RawItemProps` --references--> `Raw`  [EXTRACTED]
  app/components/raw/RawItem.tsx → app/types/Raw.ts
- `TaleCardProps` --references--> `Tale`  [EXTRACTED]
  app/components/tales/TaleCard.tsx → app/types/index.ts

## Import Cycles
- None detected.

## Communities (36 total, 14 thin omitted)

### Community 0 - "Public UI and Admin Components"
Cohesion: 0.05
Nodes (73): AdminManageCard(), AdminManageCardProps, menuItemSx, HashtagsContainer(), KindBadge(), kindLabels, kindStyles, ReviewActions() (+65 more)

### Community 1 - "API Routes and Server Data"
Cohesion: 0.05
Nodes (71): GET(), POST(), GET(), PATCH(), DELETE(), GET(), PUT(), GET() (+63 more)

### Community 2 - "Client Data Hooks and Actions"
Cohesion: 0.06
Nodes (54): AuthResponseData, createRaw(), deleteRaw(), getAllRaws(), getDeletedRaws(), getRawById(), restoreRaw(), updateRaw() (+46 more)

### Community 3 - "App Shell, Auth and Theme"
Cohesion: 0.05
Nodes (34): login(), register(), AuthProvider(), AuthProviderProps, LoginForm(), navLinks, NavTags(), Footer() (+26 more)

### Community 4 - "Editor and Content Forms"
Cohesion: 0.08
Nodes (38): EditorMenuControls(), CustomEditor(), CustomEditorProps, EditorTextReadOnly, TabPanel, TabPanelProps, TextEditor, TextEditorProps (+30 more)

### Community 5 - "Page Layouts and Section Pages"
Cohesion: 0.07
Nodes (32): AdminManageSection(), AdminManageSectionProps, AudioPlayer, HeaderTitle(), HeaderTitleProps, TalesList(), buttonClasses(), ButtonClassOptions (+24 more)

### Community 6 - "Charms Feature"
Cohesion: 0.11
Nodes (31): createCharm(), deleteCharm(), getAllCharms(), getCharmById(), getDeletedCharms(), restoreCharm(), updateCharm(), CharmList() (+23 more)

### Community 7 - "Package Manifest and Runtime Deps"
Cohesion: 0.06
Nodes (31): date-fns@^2.30.0, @emotion/react@^11.14.0, @emotion/styled@^11.14.0, jsonwebtoken@^9.0.2, @mui/x-date-pickers@^7.29.4, nodemailer@^10.6.7, react-dom@^19.0.0, @reduxjs/toolkit@^2.6.0 (+23 more)

### Community 8 - "Tiptap Extensions"
Cohesion: 0.06
Nodes (30): CustomLinkExtension, CustomSubscript, CustomSuperscript, UseExtensionsOptions, @tiptap/core@^2.11.5, @tiptap/extension-blockquote@^2.11.7, @tiptap/extension-bullet-list@^2.11.7, @tiptap/extension-font-family@^2.11.7 (+22 more)

### Community 9 - "Core Framework Dependencies"
Cohesion: 0.11
Nodes (27): dependencies, axios@^1.22.0, framer-motion@^13.1.0, lucide-react@^1.90.0, mongoose@^9.13.4, @mui/material@^6.4.8, mui-tiptap@^1.18.0, next@^16.5.1 (+19 more)

### Community 10 - "Dev Dependencies and ESLint"
Cohesion: 0.08
Nodes (24): config, devDependencies, baseline-browser-mapping@^2.11.43, eslint@^9.39.5, eslint-config-next@16.5.1, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^20 (+16 more)

### Community 11 - "Admin Login and Rate Limiting"
Cohesion: 0.14
Nodes (17): POST(), tooManyAttempts(), generateToken(), clearLoginFailures(), clientIp(), isLoginBlocked(), LOGIN_WINDOW_MS, loginAttemptKeys() (+9 more)

### Community 12 - "Raw List and Search"
Cohesion: 0.14
Nodes (14): Paginator, RawEditForm, RawForm, RawItem, RawList(), handleDelete(), handleDeleteClick(), handlePin() (+6 more)

### Community 13 - "TypeScript Configuration"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, baseUrl, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 14 - "Admin Tale Pages and Review Queue"
Cohesion: 0.20
Nodes (9): CreateTalePage(), metadata, EditTalePage(), metadata, ReviewQueuePage(), AuthGuard(), TaleForm(), handleSubmit() (+1 more)

### Community 15 - "Public Submission Form"
Cohesion: 0.21
Nodes (10): CustomEditor, FormErrors, Kind, kinds, SubmitForm(), handleSubmit(), validate(), tagOptions (+2 more)

### Community 16 - "Quote Card Export"
Cohesion: 0.29
Nodes (10): handleDownload(), COLORS, downloadQuoteCard(), QuoteCardData, renderQuoteCard(), buildBodyLines(), slugify(), stripHtml() (+2 more)

### Community 18 - "Tale Detail Page"
Cohesion: 0.47
Nodes (5): generateMetadata(), getTaleData(), Props, TaleDetail, TaleDetailPage()

### Community 19 - "ESLint Configuration"
Cohesion: 0.33
Nodes (5): extends, rules, @typescript-eslint/no-explicit-any, next/core-web-vitals, next/typescript

### Community 20 - "Tailwind Typography Config"
Cohesion: 0.33
Nodes (5): @mui/system@^9.3.0, @tailwindcss/typography@^0.5.16, @mui/system, @tailwindcss/typography, { typography }

### Community 21 - "npm Scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 22 - "Sitemap Generation"
Cohesion: 0.67
Nodes (3): getAllTales(), sitemap(), SitemapTale

## Knowledge Gaps
- **2 isolated node(s):** `next/core-web-vitals`, `next/typescript`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 202 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `API Routes and Server Data` to `Public UI and Admin Components`, `Client Data Hooks and Actions`, `App Shell, Auth and Theme`, `Editor and Content Forms`, `Page Layouts and Section Pages`, `Charms Feature`, `Package Manifest and Runtime Deps`, `Core Framework Dependencies`, `Admin Login and Rate Limiting`, `Raw List and Search`, `Admin Tale Pages and Review Queue`, `Public Submission Form`, `Tale Detail Page`, `Sitemap Generation`?**
  _High betweenness centrality (0.314) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Public UI and Admin Components` be split into smaller, more focused modules?**
  _Cohesion score 0.05172413793103448 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Public UI and Admin Components` to `API Routes and Server Data`, `App Shell, Auth and Theme`, `Editor and Content Forms`, `Page Layouts and Section Pages`, `Charms Feature`, `Package Manifest and Runtime Deps`, `Tiptap Extensions`, `Core Framework Dependencies`, `Raw List and Search`, `Public Submission Form`, `Pin Icon`?**
  _High betweenness centrality (0.148) - this node is a cross-community bridge._
- **Should `API Routes and Server Data` be split into smaller, more focused modules?**
  _Cohesion score 0.0537714712471994 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `Core Framework Dependencies` to `Client Data Hooks and Actions`, `Package Manifest and Runtime Deps`, `Tiptap Extensions`, `Tailwind Typography Config`, `MUI Icons Dependency`, `Tiptap Bold Dependency`, `Tiptap Document Dependency`, `Tiptap Dropcursor Dependency`, `Tiptap Gapcursor Dependency`, `Tiptap Italic Dependency`, `Tiptap Ordered List Dependency`, `Tiptap Placeholder Dependency`, `Tiptap Superscript Dependency`, `Tiptap Table Cell Dependency`, `Tiptap Underline Dependency`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `Client Data Hooks and Actions` be split into smaller, more focused modules?**
  _Cohesion score 0.06252587991718427 - nodes in this community are weakly interconnected._