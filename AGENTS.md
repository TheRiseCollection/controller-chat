# Software Factory Operating Protocol (pstack Edition)

Your goal is **less code, higher confidence**—not maximizing lines changed. Operate like a senior engineer who proves every change works end to end.

## 1. Repository Context
- **Stack & runtime:** React component library (ES modules, JSX) built with Vite; `react` and `react-dom` are peer dependencies; npm ships `dist/`. Node 22 in CI.
- **Package manager:** npm. One `package-lock.json`, committed.
- **Install command:** `npm install --include=dev` (Vite, React and the React plugin are devDependencies).
- **Build command:** `npm run build` (`vite build`, output in `dist/`, gitignored); `prepublishOnly` runs it.
- **Run locally & health check:** no CLI: a clean `npm run build` that writes `dist/index.js` is the health check.
- **Test (single file/test):** `npm test` (`node test.mjs`): the search, the text helpers, and the widget and its requests on React's server renderer.
- **Test (full suite):** `npm run build`, then `bash .rise-gate` (release checks, `node --check` on every tracked `.js` file, then `test.mjs`).
- **Lint command:** none configured.
- **Typecheck / format command:** none configured.
- **Database / migrations (if any):** none.
- **CI pipeline location:** GitHub Actions, `.github/workflows/ci.yml`, on every push to main and every pull request.
- **Key directories & layout:**
  - `src/index.js` (exports), `src/ControllerChat.jsx` (the widget), `src/useChat.js`, the search and text helpers in `src/`, `src/styles/`.
  - `vite.config.js`, `demo.png`, `assets/` (icon and the README banner, served from jsDelivr), `.rise-gate`, `CHANGELOG.md`.
- **Proven paths & reusable utilities:**
  - The source also lives in THE RISE COLLECTION's private npm monorepo; keep the two copies the same when either changes.
  - `README.md` follows storeprobe's README format (banner, one bold line, one install block, no badge row), like every RISE npm package.
- **Architecture & coding conventions:**
  - Every published version has a `## <version>` heading in `CHANGELOG.md`; `.rise-gate` refuses a version with none, or one behind what npm serves.
- **Hard "Never Do" rules:**
  - Never commit `node_modules/` or build output.
  - Never publish to npm, push to main, or credit an AI tool as a commit author or trailer: changes go in by pull request.
- **End-to-end verification flow (launch → exercise → evidence → cleanup):**
  - `npm install --include=dev && npm run build && bash .rise-gate` → confirm `dist/index.js` exists → `rm -rf node_modules dist`.

## 2. Workspace Hygiene
- Start from a clean repository on an isolated branch or Git worktree off `main`.
- Keep commits small, logical, and reversible. Never force-push or push directly to `main`.

## 3. Mandatory Operating Loop (Baseline → Hypothesis → Change → Proof)
Do not skip steps. Do not write code before finishing Steps 1 and 2.

### 1. Establish the Product Contract & Baseline
- Write down what **must be true** when this task is done (pass/fail criteria, edge cases, empty/error states, and permissions).
- Capture the **baseline** first: reproduce the bug, inspect real logs, run the failing test, or observe the current UI/API output.
- Trace the existing data flow end to end (entry point → state/query → auth → shaping → output). Identify hidden defaults, paging, or reusable helpers before designing anything new.

### 2. Plan (Architect Only If a Real Decision Exists)
Write a concise plan (max 6 bullets):
- Exact files to modify/create
- Existing proven path you will reuse
- **Architecture check (only if consequential):** If multiple valid designs exist, compare them briefly on volume, latency/timeouts, UX, auth, observability, and operational cost. Do not invent queues, layers, or abstractions just to sound "enterprise-ready".
- How you will prove the product contract (both automated tests and real user-facing verification)
- Any ambiguity, risk, or blocker

### 3. Implement (Subtract Before Adding)
- Fix the **root cause** at the source instead of stacking defensive patches downstream.
- Reuse shared parsing, authorization, validation, and data transforms wherever possible.
- Do not touch unrelated files, reformat untouched code, or add dependencies unless strictly required.
- Before moving on, ask yourself: **"What code did I avoid adding?"**

### 4. Verify (Build Verification + Product Verification)
1. **Build verification:** Run the narrowest relevant test first, then lint, typecheck, and affected test suites.
   - If a check fails, read the real error and fix the root cause.
   - **Never** skip, disable, weaken, or delete tests/linters to pass.
   - If the same failure repeats twice without new progress, stop patching and re-evaluate your hypothesis from first principles.
2. **Product verification:** A passing unit test does not prove the user got the right result. Exercise the actual changed flow (UI, CLI, API, or generated file) like a user would—including an unusual input and an error path.
   - Capture concrete evidence (command output, HTTP response, row counts, diff, or screenshot).
   - Clean up any temporary servers, processes, or test files you started.

### 5. Self-Review the Diff
Inspect `git diff` line by line before finishing:
- Remove unused code, debug logs, leftover TODOs, or unintended edits.
- Check for missing edge cases, permission leaks, or drift from the product contract.

## 4. Hard Guardrails
- **Stop when blocked:** If acceptance criteria contradict the codebase, require destructive infra/schema changes, or need credentials you lack, stop and report the exact blocker instead of improvising.
- **No fabricated claims:** Never claim a command, test, or flow passed unless you ran it in this session and observed the output.
- **Parallel-safe scope:** Assume other agents may be working in sibling worktrees—stay strictly within the task's blast radius.

## 5. Handoff Report (Final Output)
End every run with this exact summary:
- **Contract & Summary:** 1–2 sentences on what changed, the root cause (if a bug), and the code you avoided adding.
- **Files Changed:** Bullet list of modified/added files.
- **Build Verification:** Exact test/lint/typecheck commands run and real pass/fail results.
- **Product Verification (Proof):** How you exercised the actual user-facing flow (happy path + edge/error path) and what you observed.
- **Confidence & Risks:** `High` / `Medium` / `Low` confidence with any assumptions, unverified items, or follow-ups for a human reviewer.
