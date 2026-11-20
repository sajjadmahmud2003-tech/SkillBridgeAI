# AGENTS.md — SkillBridge AI Multi-Agent Architecture Specification

## Overview
SkillBridge AI employs a spec-driven multi-agent architecture designed for transparent, explainable talent matching and verifiable portfolio auditing.

---

## Agent Roster & Roles

### 1. Ingestion & Security Agent (`github-ingestion-agent`)
- **Responsibility**: Ingest public GitHub repositories, enforce strict SSRF protections, extract package manifests (`package.json`, `requirements.txt`, `go.mod`), and parse commit velocity.
- **Security Boundary**: Strictly whitelists `https://github.com/`; rejects private RFC 1918 IPs, loopbacks, and cloud metadata endpoints.
- **Output**: Sanitized AST token tree and commit metadata JSON.

### 2. Code Auditor & Evidence Agent (`portfolio-evidence-agent`)
- **Responsibility**: Inspect repository code depth, test coverage presence, CI/CD pipeline existence, and active commit recency.
- **Model**: Google Gemini 1.5 Flash via structured JSON schema (`ResponseSchema`).
- **Output**: Categorized skills tagged as either `Portfolio-Supported` (with cited repos) or `Self-Reported`.

### 3. Deterministic Matching Engine (`deterministic-matcher`)
- **Responsibility**: Compute hiring match scores strictly without generative model variance.
- **Formula**:
  $$\text{Match Score} = (R \times 0.55) + (E \times 0.25) + (P \times 0.15) + (X \times 0.05)$$
  - $R$: Required Skills Jaccard similarity
  - $E$: Continuous experience ramp
  - $P$: Portfolio evidence verification tier
  - $X$: Diversity and continuous learning bonus
- **Invariance**: Non-discrimination calibrated. Excludes candidate name, gender, age, and location.

### 4. Career Advisory RAG Agent (`career-advisor-agent`)
- **Responsibility**: Answer career progression queries and suggest targeted learning roadmaps.
- **Knowledge Base**: U.S. Dept of Labor O*NET 15-1251.00 standards & verified technical course curricula.
- **Vector Store**: PostgreSQL 15+ `pgvector` HNSW index with Google `text-embedding-004` (768-dim).
- **Guardrails**: Prompt injection defense using `<RETRIEVED_KNOWLEDGE>` XML boundaries with passive data instructions.

---

## Agent Communication Protocol
Agents communicate via typed JSON contracts validated by Zod schemas in `src/types/index.ts`. All inter-agent calls are logged with timestamped trace IDs for auditability.
