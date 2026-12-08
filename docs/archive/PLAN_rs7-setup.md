# PLAN_rs7-setup — rs7-infostore

## Title
rs7 setup — move the infostore copy onto its own git repo, database and rs7-shared

## Plan

- [x] **3) Git and GitHub** — set up now; nothing is committed or pushed until step 10.
  - [x] Check gh is signed in as richardstuart007, and whether the repo already exists (if it does, skip gh repo create and only check origin points at it):
    gh auth status
    gh repo view richardstuart007/rs7-infostore
  - [x] Then:
    git init -b main
    gh repo create richardstuart007/rs7-infostore --private --source . --remote origin
    git remote -v
  - [x] Don't commit before step 10. If git add was run early (before step 5), step 10's git add -A brings the staged files up to date.

- [x] **4) Databases & .env**
  - [x] User runs in pgAdmin (nothing connected to infostore — stop the old project's dev server; the hyphenated name needs the double quotes):
    CREATE DATABASE "rs7-infostore" TEMPLATE infostore;
  - [x] Check rs7-infostore has the same tables and row counts as infostore, except xlg_logging (its count doesn't matter). — Skipped at user's request 2026-12-09 (TEMPLATE copy is exact).
  - [x] .env.locallocal: point POSTGRES_URL at rs7-infostore. Remove POSTGRES_DATABASE= if nothing reads it (same check for POSTGRES_DATABASE_LOCATION).
    - POSTGRES_DATABASE_LOCATION is read by src/app/layout.tsx — kept.
    - POSTGRES_DATABASE: nothing in src reads it, but rs7-shared isn't installed yet so the package can't be checked. Set to rs7-infostore for now; re-check after step 8 and remove if rs7-shared doesn't read it.
  - [x] .env.localprod is NOT touched — it still points at the old production database infostore_prod. Warn if anything would run against it.

- [x] **5) Update the shared references**
  - [x] Read-only audit first: table of every reference to nextjs-shared, C:\claude\github, old project names, old repos (richardstuart007/infostore etc.), *.vercel.app addresses, and database names in the .env files. Mark unclear items "decide".
  - [x] Add the agreed changes to this plan, then #code:
    - nextjs-shared -> rs7-shared: imports, package.json dependency ("rs7-shared": "github:richardstuart007/rs7-shared"), next.config transpilePackages, Tailwind @source / content paths, comments
    - package.json "name" -> rs7-infostore
    - .claude/CLAUDE.md: title, references and paths updated; delete the "## Outstanding items" section
    - C:\claude\github paths -> C:\claude\rs7 (or removed). "GitHub" meaning the remote host stays.
    - comments naming old projects updated
  - [x] Agree each "decide" item (old project history, old URLs or redirects, references to old plans or docs, environment variables nothing uses) before it is changed.
  - [x] Audit done 2026-12-09. No references found to C:\claude\github, richardstuart007/infostore, *.vercel.app or other old project names. No vercel.json. .claude/CLAUDE.md has no "## Outstanding items" section (nothing to delete).
  - Agreed changes (from the standing step-5 list):
    - [x] package.json: "name" infostore → rs7-infostore; dependency "nextjs-shared": "github:richardstuart007/nextjs-shared" → "rs7-shared": "github:richardstuart007/rs7-shared"
    - [x] next.config.mjs: transpilePackages ['nextjs-shared'] → ['rs7-shared']
    - [x] src/app/globals.css: @source "../../node_modules/nextjs-shared/src" → rs7-shared
    - [x] tailwind.config.ts: content './node_modules/nextjs-shared/src/**' → rs7-shared
    - [x] Imports 'nextjs-shared/…' → 'rs7-shared/…' in 20 files: src/lib/{arguments,categories,entries,sources}.ts; src/app/layout.tsx; src/app/owner/{page,layout}.tsx, owner/logging/page.tsx, owner/cache/cache/page.tsx; src/app/dashboard/{page, entries/page, entries/new/page, entries/[ent_entid]/page, entries/[ent_entid]/edit/page}.tsx; src/app/[admin_secret]/{page, dashboard/page, dashboard/entries/page, dashboard/entries/new/page, dashboard/entries/[ent_entid]/page, dashboard/entries/[ent_entid]/edit/page}.tsx
    - [x] Comments naming nextjs-shared → rs7-shared: src/app/owner/page.tsx, owner/layout.tsx, owner/logging/page.tsx, owner/cache/cache/page.tsx
    - [x] .claude/CLAUDE.md: title "infostore" → "rs7-infostore"; "nextjs-shared" → "rs7-shared" (xlg_logging row, "## nextjs-shared usage" heading)
  - Decide items (agreed 2026-12-09):
    - [x] D1 Ports: CLAUDE.md updated to package.json's 4060/4062. User removed PORT from .env.locallocal (.env.localprod untouched, still has PORT=4062).
    - [x] D2 "InfoStore" product name kept.
    - [x] D3 package.json version 1.0.10 kept (#commit bumps patch).
    - [x] D4 .vscode title-bar colour kept.
    - [x] D5 POSTGRES_DATABASE — handled by step 8's re-check (no change now).

- [x] **6) Project .gitignore**
  - [x] Replace .gitignore with project-specific patterns only, plus .env* as a backstop:
    # Project-specific ignores only — common patterns in ~/.claude/shared/gitignore_global
    # .env* repeated here as a backstop: the global file is on Google Drive and is silently skipped if Drive isn't available
    .env*
  - [x] Remove every line the global file already covers (.vercel, node_modules, .next, AGENTS.md, ...) and any .env variant such as .env*.local.
  - [x] Add any genuinely project-specific pattern below the backstop line. (None needed.)
  - [x] If AGENTS.md is already tracked, untrack it: (not tracked, not present — nothing to do)
    git rm --cached AGENTS.md

- [x] **7) Replace .env with .env.locallocal** (after step 4)
  - [x] Claude copies it directly (user decision 2026-12-09: .env is a temporary file, only needed for the reinstall/build, so Claude may overwrite it from .env.locallocal itself without asking):
    Copy-Item .env.locallocal .env -Force
  - [x] Check (no output means identical):
    Compare-Object (Get-Content .env) (Get-Content .env.locallocal)
  - [x] Leave .env like this through step 10 — do not run localprod in between.

- [x] **8) #reinstall**
  - [x] Run the reinstall skill: deletes node_modules / .next / package-lock.json, npm install (fetches rs7-shared from the private GitHub repo), tsc, build.
  - [x] Run the skill's "force a fresh git-ref resolution" step for rs7-shared (not nextjs-shared).
  - [x] Confirm the installed rs7-shared commit matches the latest rs7-shared commit on GitHub.
  - [x] Check whether node_modules/rs7-shared reads POSTGRES_DATABASE; if not, remove it from .env.locallocal (carried over from step 4).
  - [x] Decide: POSTGRES_USER / POSTGRES_HOST / POSTGRES_PASSWORD in .env.locallocal — nothing in src or rs7-shared reads them (db connects via POSTGRES_URL only). Kept (user, 2026-12-09) — to be decided in a later global sweep across all projects.

- [x] **9) Test locally** (locallocal only) — user confirmed working 2026-12-09.
  - [x] Pages styled correctly, login works, /owner loads (or the admin path).
  - [x] New rows land in rs7-infostore, not infostore.

- [x] **10) #commit**
  - [x] Check no secrets will be committed — every .env file listed as ignored, none in the status list (if one appears, stop and fix before #commit): done 2026-12-09 — all three .env files ignored, none in status.
    git check-ignore .env .env.locallocal .env.localprod
    git status --short
  - [x] Confirm any manual SQL from earlier steps has been run. (Only SQL was step 4's CREATE DATABASE — confirmed run.)
  - [x] #commit: type-check and build, patch version bump, first commit (everything, git add -A), push to GitHub (push.autoSetupRemote sets the upstream), then this plan moved to docs/archive and that move committed and pushed too.
  - [x] Check the commit is on GitHub: ba55a09 pushed, main tracking origin/main.
    git log --oneline -3
    git status -sb

## Changes

- 2026-12-09 — Step 3: gh signed in as richardstuart007; repo did not exist. Ran git init -b main, created private repo richardstuart007/rs7-infostore, origin = https://github.com/richardstuart007/rs7-infostore.git. Nothing staged or committed.
- 2026-12-09 — Step 4: .env.locallocal POSTGRES_URL and POSTGRES_DATABASE → rs7-infostore. .env.localprod untouched. User confirmed CREATE DATABASE "rs7-infostore" TEMPLATE infostore ran. Row-count comparison skipped at user's request.

### Step 5 — nextjs-shared → rs7-shared
#### package.json
- "name" infostore → rs7-infostore; dependency nextjs-shared → "rs7-shared": "github:richardstuart007/rs7-shared"
#### next.config.mjs, tailwind.config.ts, src/app/globals.css
- transpilePackages, Tailwind content path and @source path → rs7-shared
#### src/lib/{arguments,categories,entries,sources}.ts, src/app/layout.tsx, src/app/owner/* (4), src/app/dashboard/* (5), src/app/[admin_secret]/* (6)
- All 'nextjs-shared/…' imports and comments → 'rs7-shared/…'. No logic changed.
#### .claude/CLAUDE.md
- Title → rs7-infostore; ports 3040/3042 → 4060/4062 (matching package.json); nextjs-shared → rs7-shared
#### .env.locallocal
- PORT removed (by user)

### Step 7 — .env
#### .env
- Overwritten from .env.locallocal (run by user this time); verified identical. From now on Claude copies .env.locallocal over .env itself when needed.

### Step 8 — #reinstall
- Leaked-env check clean. node_modules / package-lock.json / .next were not present (fresh copy). npm install --legacy-peer-deps: 78 packages added.
- Forced rs7-shared re-resolution: rs7-shared@2.1.99, commit 592f70e2eb5d4d9a170e40ff645d3118eb7d1d48 = GitHub HEAD. package.json not modified.
- npx tsc --noEmit passed; npm run build passed (all routes, .env = locallocal).
#### .env.locallocal
- POSTGRES_DATABASE removed — not read by src or rs7-shared. .env re-copied from .env.locallocal and verified identical.

### Step 6 — .gitignore
#### .gitignore
- Was a single comment line pointing at the old ~/.gitignore_global path. Replaced with the header pointing at ~/.claude/shared/gitignore_global plus the .env* backstop. No project-specific patterns needed. AGENTS.md not tracked. git check-ignore confirms .env, .env.locallocal, .env.localprod are ignored by .gitignore:3.

### Step 9 — local test
- User confirmed locallocal works against rs7-infostore.

### Step 10 — #commit
#### package.json
- Version 1.0.10 → 1.0.11 (patch bump). tsc and build passed with .env = locallocal.

## Testing
- [ ] Open / and /dashboard/entries and confirm pages are styled (Tailwind picking up rs7-shared)
- [ ] Open /owner and /admin_secret/dashboard and confirm they load
- [ ] Add or edit an entry and confirm the row lands in rs7-infostore, not infostore
