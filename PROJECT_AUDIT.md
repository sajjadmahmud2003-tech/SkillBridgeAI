# PROJECT_AUDIT.md — SkillBridge AI Codebase Audit & Implementation Plan

> **Audit Date:** December 8, 2026  
> **Repository:** `d:\skillbridgeai` (Branch: `main`, Commit: `ee40c18` + uncommitted working-tree drift)  
> **Scope:** Complete inspection of architecture, routes, components, APIs, domain engines, database migrations, security posture, and test coverage prior to Stage 2.

---

## 1. Existing Architecture

### Framework & Tooling (`package.json`, `tsconfig.json`, `tailwind.config.ts`)
- **Framework:** Next.js `14.2.24` (App Router) with React `18.3.1`
- **Language:** TypeScript `^5.7.3` (`strict: true`)
- **Styling:** Tailwind CSS `^3.4.17` (`darkMode: "class"`), `clsx`, `tailwind-merge`, `lucide-react` (`^0.475.0`), `recharts` (`^2.15.1`)
- **Database / Auth SDKs Installed:** `@supabase/supabase-js` (`^2.48.1`), `@supabase/ssr` (`^0.5.2`)
- **AI SDK Installed:** `@google/generative-ai` (`^0.24.0`)
- **Testing & Linting:** `vitest` (`^2.1.8`), `eslint-config-next` (`14.2.24`)
- **Missing Target Packages:** `zod` (for strict request/response validation), `shadcn/ui` primitives (currently using custom components under `src/components/ui/`)

### Quality Baseline (Verified at Audit Time)
- `npx tsc --noEmit`: **Passed** (0 TypeScript errors)
- `npm run lint`: **Passed** (`✔ No ESLint warnings or errors`)
- `npm run test`: **Passed** (4 test files, 17/17 tests passing)
- **Working Tree Drift Warning (`git status`):** Local `main` is 3 commits ahead of `origin/main`, and 4 tracked files have unstaged modifications in the working tree:
  - `.cursorrules` (currently empty in working tree vs. committed `d50f1e6`)
  - `AGENTS.md` (currently empty in working tree vs. committed `ee40c18`)
  - `src/app/docs/page.tsx` (**0 bytes** in working tree vs. 386 lines in committed `ee40c18` — visiting `/docs` currently triggers a runtime/build error due to missing default export)
  - `src/components/ui/Navbar.tsx` (`/docs` navigation links removed in working tree)

### State Management Architecture
- Global client-side React Context in `src/context/AppContext.tsx` wraps the entire application inside `src/app/layout.tsx`.
- Initializes all application data (`allProfiles`, `currentUser`, `candidateSkills`, `portfolioAnalyses`, `jobs`, `savedJobIds`, `applications`, `learningResources`, `learningProgress`) from `src/lib/demo-data.ts` and persists subsets (`sb_current_user`, `sb_skills`, `sb_applications`, `sb_jobs`) to browser `localStorage`.
- Supabase clients (`src/lib/supabase/client.ts`, `server.ts`, `admin.ts`) exist as utilities but are **not wired** into authentication, state hydration, or any write operations.

---

## 2. Existing Features (Verified Working in Current State)

| Area | File(s) | Status & Observations |
| :--- | :--- | :--- |
| **Landing Page & Match Simulator** | `src/app/page.tsx` | Responsive hero, 3-pillar overview, interactive skill toggle preview computing live scores via `calculateJobMatch` against `DEMO_JOBS[0]`. |
| **Deterministic Job Matching Engine** | `src/lib/matching/index.ts`, `src/__tests__/matching.test.ts` | Pure, reproducible 4-factor weighted formula: `Required (0.55) + Evidence (0.25) + Preferred (0.15) + Experience (0.05)`, skill normalization, separate eligibility checks, and human-readable breakdown. 5/5 unit tests pass. |
| **Portfolio URL SSRF Validator** | `src/lib/portfolio/index.ts`, `src/__tests__/portfolio.test.ts` | Validates `github.com` / `www.github.com` URLs, rejects localhost, `127.0.0.1`, `169.254.169.254`, non-GitHub domains, and reserved GitHub paths. Fetches repo metadata + README via GitHub REST API v3 with 8s abort timeout. |
| **RAG Chunking & Local Cosine Engine** | `src/lib/rag/index.ts`, `src/__tests__/rag.test.ts` | Sliding-window chunker (`chunkSize=400`, `overlap=50`), 768-dim local hash embedding fallback, cosine similarity ranking, XML `<RETRIEVED_KNOWLEDGE>` boundary prompting, and clickable citation mapping. |
| **UI Component System** | `src/components/ui/Navbar.tsx`, `Footer.tsx`, `Modal.tsx`, `Badge.tsx` | Cohesive SaaS visual identity (slate/navy/blue/indigo/emerald badges, accessible modals with Escape key handling, responsive mobile drawer). |
| **180s Pitch Deck & Recorder** | `src/app/pitch/page.tsx`, `pitch_presentation.html` | Interactive slide timer and MediaRecorder WebM capture for hackathon presentation. |

---

## 3. Incomplete Features, Bugs & Demo-Only Functionality

### A. Authentication & Role-Based Access (`src/app/auth/page.tsx`, `src/context/AppContext.tsx`)
- **Demo-Only Auth:** `handleCustomSubmit` on `/auth` does not call Supabase Auth (`signUp` / `signInWithPassword`). Sign-up generates a fake client ID (`user-${Date.now()}`) in memory; sign-in redirects without verifying credentials.
- **No Password Recovery or Session Middleware:** No password reset flow exists, and there is no `src/middleware.ts` to refresh Supabase SSR cookies or protect `/dashboard`, `/employer`, `/profile`, or `/analytics`.
- **Client-Controlled Persona Switching:** `Navbar.tsx` and `/auth` let any visitor switch directly between Candidate and Employer personas via `setCurrentUser`, bypassing authorization.

### B. AI GitHub Portfolio Analyzer (`src/lib/portfolio/index.ts`, `src/app/analyzer/page.tsx`, `src/app/api/portfolio/analyze/route.ts`)
- **Shallow Inspection Scope:** `fetchGitHubRepoDetails` only fetches `/repos/{owner}/{repo}` and `/readme`. It does **not** fetch repository file structure (git trees), language breakdown (`/languages`), dependency/config files (`package.json`, `requirements.txt`, `pyproject.toml`, `go.mod`, `Dockerfile`), or selected source files.
- **Incomplete Output Structure:** Returns `summary` + `skills[]`, but lacks required audit sections: **Project Complexity**, **Code Quality Observations**, **Missing Documentation**, **Improvement Recommendations**, and separation of *Detected Skills* vs *Evidence-Supported Skills* vs *Independently Assessed Proficiency*.
- **Silent Fabrication / Fallback Masking Errors:**
  - When a profile-only URL (`https://github.com/owner`) is passed, lines 241–247 invent fake repository metadata (`${owner}/portfolio-hub`, `stars: 35`, fake README).
  - When GitHub API fails (404, 403 rate limit, network error) or `GEMINI_API_KEY` is missing, lines 249–268 silently return demonstration skills (`Demo Extractor Active` / `is_fallback: true`) instead of surfacing explicit error/rate-limit/configuration states in production mode.
- **No Persistence:** Results are stored only in React state (`portfolioAnalyses`) and `localStorage` (`sb_skills`), never persisted to Supabase.

### C. Job Marketplace & Matching (`src/app/jobs/page.tsx`, `src/app/api/jobs/match/route.ts`, `src/context/AppContext.tsx`)
- **Hardcoded Application Match Score:** `AppContext.submitApplication` (line 204) hardcodes `match_score: 85` instead of persisting the computed score and `match_breakdown` from `calculateJobMatch`.
- **No Persistence:** `savedJobIds` is not persisted to `localStorage` or Supabase `saved_jobs`; `applications` and `jobs` never sync with Supabase.
- **API Route Uses Static Demo Data:** `/api/jobs/match` looks up jobs strictly from `DEMO_JOBS` in memory rather than querying Supabase `jobs` + `job_skills`.

### D. AI Career Copilot & RAG Roadmap (`src/app/advisor/page.tsx`, `src/app/roadmap/page.tsx`, `src/lib/rag/index.ts`, `src/app/api/career/advisor/route.ts`)
- **Single-Turn Advisor Only:** `/advisor` has no conversation history state or persistence (`advisor_conversations` / `advisor_messages`).
- **Silent Fallback on Missing Gemini Key:** `generateCareerAdvice` returns a hardcoded static answer (`PyTorch`, `Distributed Training`, `LLM Evaluation (Ragas)`) whenever `GEMINI_API_KEY` is missing or fails, without telling the user clearly that live Gemini inference is unavailable.
- **Wrong Supabase Client in RAG Engine:** `src/lib/rag/index.ts` imports `createClient` from `@/lib/supabase/client` (browser client) instead of the server client, even though it executes inside server route `/api/career/advisor`.
- **Static Roadmap Page (`/roadmap`):**
  - Hardcoded to benchmark against `DEMO_JOBS[0]` regardless of `selectedTargetTrack` (and `selectedTargetTrack` has no UI dropdown).
  - Does **not** call Gemini + pgvector RAG to generate a personalized roadmap with practical projects and estimated durations.
  - `learningProgress` is not persisted to `localStorage` or Supabase `learning_progress`.
- **Dashboard Hardcoding (`/dashboard`):** Lines 341–350 display two hardcoded learning cards (`LangChain for LLM Development`, `Deep Learning Specialization`) instead of reading live `learningProgress`.

### E. Technical Assessment Module
- **Completely Missing:** No database tables (`assessments`, `assessment_questions`, `assessment_attempts`), no API routes (`/api/assessments`, `/api/assessments/[id]/submit`), no UI for employers to create assessments or candidates to take timed coding/MCQ tests, and no isolated execution sandbox integration (e.g., Judge0).

### F. Employer ATS & Profile Management (`src/app/employer/page.tsx`, `src/app/profile/page.tsx`, `src/app/analytics/page.tsx`)
- **Candidate Evidence Bug in Employer Modal:** In `src/app/employer/page.tsx` line 280, the "Inspect Candidate" modal renders the global `candidateSkills` state (Alex Chen's skills) for *every* applicant instead of loading skills belonging to `inspectingApplication.candidate_id`.
- **Missing Employer ATS Capabilities:** Cannot edit/close existing job postings, cannot view applicant GitHub portfolio analysis reports or coding assessment results inside the ATS modal, and stage transitions are not persisted to `applications` or `application_events` in Supabase.
- **Profile Form State Sync Bug:** In `src/app/profile/page.tsx`, switching personas via the Navbar does not update the component's local `useState` edit fields (`fullName`, `headline`, `bio`, etc.), and `updateCurrentUser` does not update `allProfiles` in `localStorage`.
- **Static Analytics API:** `GET /api/analytics` ignores live data and returns counts strictly from `DEMO_JOBS` / `DEMO_APPLICATIONS` with a hardcoded `average_match_score: 87.5`.

### G. Broken Route & Test Gaps
- **`/docs` Route Broken in Working Tree:** `src/app/docs/page.tsx` is currently 0 bytes in the working directory.
- **Application Lifecycle Test Not Integrated:** `src/__tests__/applications.test.ts` tests a local `canTransitionStatus` function defined inside the test file itself rather than testing `AppContext` or real API route handlers.

---

## 4. Database Status (`supabase/migrations/20240101000000_init_skillbridge.sql` & `supabase/seed.sql`)

### Existing Tables (13 tables)
`profiles`, `candidate_skills`, `portfolio_analyses`, `portfolio_evidence`, `jobs`, `job_skills`, `applications`, `saved_jobs`, `learning_resources`, `learning_progress`, `documents`, `document_chunks` (pgvector `vector(768)` + HNSW index), `audit_events`.

### Schema & Migration Gaps vs. Requirements
1. **Missing Auth Foreign Key & Profile Trigger:** `profiles.id` is not linked to `auth.users(id) ON DELETE CASCADE`, and there is no database trigger (`on_auth_user_created`) or secure signup transaction to provision role-specific profiles.
2. **Missing Required Tables:**
   - `candidate_profiles` & `employer_profiles` (role-specific metadata)
   - `repositories` (normalized GitHub repo metadata, languages, file structure, star/size metrics)
   - `assessments`, `assessment_questions`, `assessment_attempts`
   - `match_results` (persisted deterministic matching reports and breakdowns)
   - `advisor_conversations` & `advisor_messages` (or `chat_messages`)
   - `application_events` (dedicated audit trail for ATS stage changes)
   - Naming alignment / views for `verified_skills`, `knowledge_documents`, `document_embeddings`
3. **Seed Data Separation:** `supabase/seed.sql` seeds static profiles/jobs directly into `profiles` without `auth.users` entries, which will conflict once `profiles.id` references `auth.users(id)`.

---

## 5. API Integration Status

| Endpoint | Exists? | Status | Issues |
| :--- | :---: | :--- | :--- |
| `POST /api/portfolio/analyze` | Yes | Partial | Accepts `githubToken` & `geminiApiKey` from client body; no auth; no Zod; no DB persistence; shallow repo inspection; masks errors with fallback demo data. |
| `POST /api/jobs/match` | Yes | Partial | Computes deterministic match from `DEMO_JOBS` + client `candidateSkills` array; no auth; no Zod; does not query/store in Supabase. |
| `POST /api/career/advisor` | Yes | Partial | Calls `generateCareerAdvice`; accepts `geminiApiKey` from client body; no auth; no Zod; no conversation history persistence. |
| `GET /api/analytics` | Yes | Demo-only | Reads `DEMO_JOBS`/`DEMO_APPLICATIONS` only; hardcodes `average_match_score: 87.5`; no employer authorization. |
| `/api/auth/register`, `/login`, `/logout` | **No** | Missing | Needed for real Supabase SSR authentication and server-side role provisioning. |
| `/api/profile`, `/api/profile/update` | **No** | Missing | Needed for server-validated profile & skill mutations. |
| `/api/analyzer/repository`, `/report` | **No** | Missing | Needed to separate repo analysis execution & saved report retrieval. |
| `/api/jobs`, `/api/jobs/[id]`, `/apply` | **No** | Missing | Needed for DB-backed job listing, saving, and transactional application submission. |
| `/api/ai/roadmap` | **No** | Missing | Needed for RAG-grounded personalized learning roadmap generation. |
| `/api/assessments`, `/[id]/submit` | **No** | Missing | Needed for coding/MCQ assessment management and Judge0 sandbox evaluation. |
| `/api/employer/jobs`, `/applicants`, `/analytics` | **No** | Missing | Needed for role-gated employer ATS mutations and live analytics. |

---

## 6. Security Issues & Vulnerabilities Identified

1. **CRITICAL — Self-Service Role Escalation in RLS (`profiles`):**
   - Policy `"Users can update their own profile"` (`USING (auth.uid() = id)`) places no column-level or `WITH CHECK` restriction on `profiles.role`. An authenticated candidate could update their own `role` to `'employer'` or `'admin'`.
2. **CRITICAL — Unauthenticated / Over-Permissive RLS Policies:**
   - `profiles`, `candidate_skills`, and `portfolio_evidence` use `FOR SELECT USING (true)`, exposing candidate data to anonymous (`anon`) queries.
   - `audit_events` has **no** `ENABLE ROW LEVEL SECURITY` statement at all.
   - `portfolio_analyses` and `portfolio_evidence` have no `INSERT`/`UPDATE`/`DELETE` policies.
3. **HIGH — Zero Server-Side Authentication or RBAC on API Routes:**
   - All existing `/api/*` endpoints accept unauthenticated requests and blindly trust `candidateSkills`, `role`, or `experienceYears` supplied by the client.
4. **HIGH — Client-Supplied Secrets Pattern:**
   - `/api/portfolio/analyze` and `/api/career/advisor` read `geminiApiKey` and `githubToken` from request JSON payloads, inviting insecure client-side secret handling. Credentials must stay strictly server-side via `process.env`.
5. **HIGH — Missing Input Validation & Error Sanitization:**
   - API routes lack `zod` schema validation and return raw `err.message` on `500` responses, risking internal stack/API detail leakage.
6. **MEDIUM — SSRF & URL Hardening Gaps in `validateGitHubUrl`:**
   - Should explicitly require `https:` protocol, reject embedded credentials (`username:password@github.com`), reject custom ports, reject query/fragment tricks, and enforce strict path parsing (`owner/repo` only when repo analysis is requested) plus file-size caps when reading GitHub files.
7. **MEDIUM — Missing `SECURITY DEFINER` / `search_path` Hardening on RPC:**
   - `match_document_chunks` function in SQL migration should explicitly configure `SET search_path = public, extensions` to prevent search-path hijacking.

---

## 7. Prioritized Implementation Plan (Stages 2–9)

1. **Stage 2 — Implementation Plan, Database Schema & Environment Spec:**
   - Design complete relational + pgvector SQL migration (`002_production_schema_and_rls.sql`) adding `candidate_profiles`, `employer_profiles`, `repositories`, `match_results`, `assessments`, `assessment_questions`, `assessment_attempts`, `advisor_conversations`, `advisor_messages`, `application_events`, and fixed/strict RLS policies (preventing role self-escalation).
   - Separate dev/hackathon seed data cleanly from production tables (`is_demo` flags & demo account setup script).
   - Update `.env.example` (including Judge0 / execution sandbox & app mode flags) and restore working-tree drift (`AGENTS.md`, `.cursorrules`, `src/app/docs/page.tsx`).

2. **Stage 3 — Supabase Auth, RBAC Middleware & Profile Persistence:**
   - Install `zod`; add `src/middleware.ts` for Supabase SSR session refresh and route protection.
   - Implement `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, password recovery UI on `/auth`, and server-enforced role provisioning (never trusting client role updates).
   - Implement `/api/profile` & `/api/profile/update`, wiring `AppContext` and `/profile` cleanly to Supabase when configured (with clear separation from Hackathon Demo Mode).

3. **Stage 4 — Production AI GitHub Portfolio Analyzer:**
   - Upgrade `src/lib/portfolio/index.ts` with strict HTTPS-only SSRF validation, repo tree traversal, language stats, dependency/config manifest inspection (`package.json`, `requirements.txt`, etc.), bounded source file inspection (file-size & count caps), and explicit rate-limit/missing-key error handling.
   - Generate full structured audit report (Detected Skills vs Evidence-Supported Skills vs Independently Assessed Proficiency, Project Complexity, Code Quality Observations, Missing Documentation, Improvement Recommendations).
   - Implement `/api/analyzer/repository` & `/api/analyzer/report` with Supabase persistence into `repositories`, `portfolio_analyses`, `portfolio_evidence`, and `verified_skills`/`candidate_skills`.

4. **Stage 5 — Intelligent Job Matching Engine & Marketplace:**
   - Implement `/api/jobs`, `/api/jobs/[id]`, `/api/jobs/[id]/apply`, `/api/jobs/[id]/save`, `/api/matching`, and `/api/matching/[jobId]` with Zod validation.
   - Persist deterministic match calculations and breakdowns into `match_results` and `applications` (fixing the hardcoded `match_score: 85` bug).
   - Wire `/jobs` and `/dashboard` to real DB queries in Live Mode and clean Demo Mode state otherwise.

5. **Stage 6 — Gemini Career Copilot & RAG-Based Learning Roadmap:**
   - Fix `src/lib/rag/index.ts` to use server-side Supabase client and strict server-side `GEMINI_API_KEY`.
   - Implement `/api/ai/advisor` (with multi-turn conversation history in `advisor_conversations`/`advisor_messages`) and `/api/ai/roadmap` (using pgvector chunks + Gemini to output topic, priority, verified resources, duration, practical project, and completion tracking).
   - Upgrade `/advisor`, `/roadmap`, and `/dashboard` to remove hardcoded track/course lists and show honest configuration notices if `GEMINI_API_KEY` is missing.

6. **Stage 7 — Technical Assessment Module & Complete Employer ATS:**
   - Integrate isolated sandbox execution (Judge0 CE / RapidAPI or configurable `JUDGE0_API_URL` with explicit configuration state and safe MCQ/test-case runner—zero local code execution).
   - Implement `/api/assessments`, `/api/assessments/[id]/submit`, `/api/employer/jobs`, `/api/employer/applicants`, and `/api/employer/analytics`.
   - Build `/assessments` candidate & employer UIs, fix the `/employer` applicant skills modal bug, enable job editing, applicant GitHub report/assessment inspection, and `application_events` audit history.

7. **Stage 8 — Comprehensive Testing & QA:**
   - Expand Vitest test suites to cover Auth RBAC boundaries, Zod API contracts, SSRF/GitHub edge cases, deterministic matching edge cases, RAG chunking/error handling, ATS status transitions + unauthorized access prevention, and assessment submission/scoring.
   - Verify mobile responsiveness, accessibility, `tsc --noEmit`, `npm run lint`, and `npm run build`.

8. **Stage 9 — Vercel Deployment Configuration & Final Documentation:**
   - Prepare Vercel config (`next.config.mjs`, environment guide), update `README.md`, `docs/DATABASE_SETUP.md`, `/docs`, and provide complete testing report and hackathon demo instructions.
