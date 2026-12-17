Markdown

````markdown
# MASTER PROJECT SPECIFICATION & FINAL BUILD PROMPT: SYNAPSE (v4.0 — 10/10 COMPLETE SPEC)

## 1. PROJECT OVERVIEW & VISION
Build **SYNAPSE**, an interactive web platform and AI/ML engineering portfolio project functioning as a **"Digital Twin" Legacy & Decision Simulator (Personal Cognitive Sandbox)**.

Unlike generic AI assistants that offer broad advice from the open internet, SYNAPSE models a lightweight Cognitive Digital Twin grounded in five personal dimensions:
1. **Past writing and responses**
2. **Personal values and priorities**
3. **Risk tolerance**
4. **Previous decisions and their outcomes**
5. **Behavioral patterns and preferences**

Users can pose high-stakes life or career dilemmas—such as *"Should I accept this internship or spend six months building my startup?"* or *"How will my future self 5 years from now view this choice?"*—and watch two distinct versions of themselves, their **Risk-Taker Self** vs. their **Pragmatic Self**, engage in a live, structured debate on screen before synthesizing a data-backed decision comparison.

**Dual Objective:**
1. **Functional Product:** Deliver an intuitive, responsive, visually striking cognitive sandbox.
2. **Developer Portfolio Showcase:** Demonstrate end-to-end full-stack architecture, stateful multi-agent AI orchestration, vector retrieval, interactive 3D/SVG data visualization, and privacy-by-default engineering.

---

## 2. CRITICAL LEGAL & PRIVACY CONSTRAINT (ZERO-COLLECTION BY DESIGN)
Because this platform simulates personal cognition, it must adhere strictly to **privacy-by-default principles aligned with India's Digital Personal Data Protection (DPDP) Act, 2023 (and DPDP Rules, 2025)**:
- **No Forced Data Collection:** Never require users to sign up, create an account, or submit personal identifying information (names, emails, phone numbers, or persistent personal archives) to use the platform.
- **Pre-Loaded Interactive Sandbox First:** Launch directly into an active sandbox pre-populated with rich, realistic sample cognitive profiles (`twin_cs_builder_01` and `twin_research_pragmatist_02`). Visitors must be able to run simulations and debates in one click with zero friction.
- **Ephemeral / Client-Side Session Mode:** If a user chooses to paste custom text, adjust sliders, or test their own dilemma, process all inputs strictly in volatile React state / browser `sessionStorage` (`synapse_session_*`) with an explicit **"Purge Twin / Wipe Session"** button that immediately destroys all session data on click or tab close.
- **No Server Request-Body Logging:** Configure FastAPI / Uvicorn and hosting middleware so raw request bodies, custom dilemmas, and pasted writing samples sent to `/api/simulate` or `/api/debate/stream` are never written to access logs, stdout traces, or external observability payloads.
- **Transparent Architecture Disclosure:** Display a clear **"DPDP-Minded Zero-Collection Architecture"** badge in the UI and architecture drawer explaining that zero personal data is logged, stored on external databases, or retained across sessions.

---

## 3. CORE VISUAL ANCHOR: THE LIVE COGNITIVE BRAIN / TWIN METER
Create a centerpiece interactive visual—a **3D WebGL (Three.js / React Three Fiber) or multi-layered interactive SVG Human Brain** (with an automatic lightweight 2D SVG fallback mode)—that acts as a live **Cognitive Calibration & Knowledge Meter** showing how much the model currently knows about the active twin:

- **Dynamic Knowledge & Confidence Fill:** As sample datasets load, behavioral sliders change, or decision logs are toggled, glowing neural pathways and volumetric fill levels illuminate across three distinct anatomical zones:
  1. **Prefrontal Cortex (`prefrontal_risk` — Risk & Strategic Trade-Offs):** Maps to risk tolerance score and loss-aversion sensitivity.
  2. **Temporal & Memory Lobes (`temporal_memory` — Writing & Historical Context):** Maps to ingested writing signals and logged decision outcomes.
  3. **Limbic & Core Network (`limbic_values` — Values & Behavioral Patterns):** Maps to core priorities, recurring habits, and behavioral tags.
- **Interactive Region Inspection:** Clicking or hovering over any brain region highlights the exact traits, memories, and weights stored in that module and filters the active citations used during the AI debate.
- **Real-Time Calibration Percentage:** Display the live **Twin Calibration Index** computed deterministically from the formula in Section 4.3.

---

## 4. EXACT DATA SCHEMAS, PRESETS & DETERMINISTIC SCORING FORMULAS

### 4.1 Cognitive Profile Schema (JSON)
All frontend meters, backend prompts, and exporters must validate against this exact structure:

```json
{
  "twinId": "twin_cs_builder_01",
  "profileName": "Final-Year CS Builder",
  "isSamplePreset": true,
  "values": {
    "autonomy": 8.5,
    "financialSecurity": 4.5,
    "technicalMastery": 9.0,
    "careerPrestige": 5.0,
    "impactScale": 8.0
  },
  "riskTolerance": {
    "score": 8,
    "lossAversionFactor": 0.35
  },
  "writingSignals": {
    "toneTags": ["direct", "analytical", "high-conviction"],
    "avgSentenceComplexity": 18.4,
    "recurringMotifs": ["shipping fast", "asymmetric bets", "avoiding stagnation"]
  },
  "behavioralPatterns": {
    "decisionSpeed": "fast-iterative",
    "ambiguityTolerance": "high",
    "defaultFallbackUnderStress": "build-and-test"
  },
  "decisionLogs": [
    {
      "id": "dec_001",
      "dilemma": "Join safe campus club role vs. build solo AI tool for 3 months",
      "choice": "Built solo AI tool for 3 months",
      "outcome": "Shipped working prototype and gained strong portfolio proof, though initial traction was slow",
      "lesson": "High-autonomy building compounds skills faster than passive roles when runway allows",
      "tags": ["autonomy", "building", "career"]
    }
  ]
}

````

**Field Constraints & Ranges:**

- `values.*`: float in `[0.0, 10.0]` (step `0.5`).
- `riskTolerance.score`: integer in `[1, 10]`.
- `riskTolerance.lossAversionFactor`: float in `[0.0, 1.0]` (higher = stronger sensitivity to downside loss).
- `writingSignals.toneTags`: array of `1–6` non-empty strings.
- `writingSignals.avgSentenceComplexity`: float in `[1.0, 60.0]` (mean words per sentence).
- `writingSignals.recurringMotifs`: array of `1–8` non-empty strings.
- `decisionLogs`: array of `0–25` objects; each requires non-empty `id`, `dilemma`, `choice`, `outcome`, `lesson`, and `tags` (`string[]`).

### 4.2 Sample Presets (`twin_cs_builder_01` & `twin_research_pragmatist_02`)

Both presets must be included in `data/presets.ts` so instant persona switching works out of the box:

- **`twin_cs_builder_01` ("Final-Year CS Builder"):** High autonomy (`8.5`), high technical mastery (`9.0`), risk score `8`, `lossAversionFactor: 0.35`, with past build-vs.-safe-path logs.
- **`twin_research_pragmatist_02` ("Research & Systems Pragmatist"):** Includes **5 complete decision logs** (`logScore = 100`), balanced autonomy (`7.0`) and financial security (`7.5`), high technical mastery (`9.5`), risk score `5`, `lossAversionFactor: 0.62`, deliberate/evidence-driven writing signals, and past research/engineering trade-offs.

JSON

```json
{
  "twinId": "twin_research_pragmatist_02",
  "profileName": "Research & Systems Pragmatist",
  "isSamplePreset": true,
  "values": {
    "autonomy": 7.0,
    "financialSecurity": 7.5,
    "technicalMastery": 9.5,
    "careerPrestige": 6.5,
    "impactScale": 7.5
  },
  "riskTolerance": {
    "score": 5,
    "lossAversionFactor": 0.62
  },
  "writingSignals": {
    "toneTags": ["measured", "empirical", "structured"],
    "avgSentenceComplexity": 21.2,
    "recurringMotifs": ["verifiable benchmarks", "runway protection", "deep fundamentals"]
  },
  "behavioralPatterns": {
    "decisionSpeed": "deliberate-validated",
    "ambiguityTolerance": "moderate",
    "defaultFallbackUnderStress": "benchmark-and-scope"
  },
  "decisionLogs": [
    {
      "id": "rp_001",
      "dilemma": "Publish quick benchmark blog vs. run 3-week ablation study first",
      "choice": "Ran full 3-week ablation study before publishing",
      "outcome": "Caught an evaluation leak early and earned stronger technical credibility",
      "lesson": "Empirical rigor prevents false confidence even when delaying initial visibility",
      "tags": ["benchmarks", "rigor", "research"]
    },
    {
      "id": "rp_002",
      "dilemma": "Take paid systems engineering contract vs. unpaid open-source core work",
      "choice": "Took paid systems contract for 4 months while contributing on weekends",
      "outcome": "Secured financial runway and learned production observability under SLA pressure",
      "lesson": "Paid constraints can fund sustainable independence if scope stays bounded",
      "tags": ["runway", "systems", "career"]
    },
    {
      "id": "rp_003",
      "dilemma": "Adopt heavy distributed framework vs. single-node modular service for MVP",
      "choice": "Built modular single-node service with clean interfaces",
      "outcome": "Shipped two weeks early with low operational overhead and clear migration seams",
      "lesson": "Match architectural complexity to actual scale rather than hypothetical load",
      "tags": ["architecture", "pragmatism", "delivery"]
    },
    {
      "id": "rp_004",
      "dilemma": "Join fast-moving startup team with equity vs. established lab/platform team",
      "choice": "Joined established platform team with mentorship and clear ownership",
      "outcome": "Gained deep debugging habits and steady income, though product pivots were slower",
      "lesson": "Strong engineering mentorship compounds early-career judgment reliably",
      "tags": ["mentorship", "stability", "growth"]
    },
    {
      "id": "rp_005",
      "dilemma": "Rewrite legacy parser from scratch vs. incremental refactor with regression tests",
      "choice": "Incremental refactor guarded by golden test fixtures",
      "outcome": "Zero regressions across releases and full refactor completed in five sprints",
      "lesson": "Incremental change with test safety beats big-bang rewrites on live codebases",
      "tags": ["refactoring", "testing", "risk"]
    }
  ]
}

```

### 4.3 Twin Calibration Index Formula (Deterministic)

Compute the **Twin Calibration Index** identically on both client and server so the UI Brain Meter and backend grounding score never diverge:

1. **Completeness Rules:**
   - A `decisionLog` is **complete** if `dilemma`, `choice`, `outcome`, and `lesson` are each non-empty trimmed strings (`>= 5` chars). Let `completeLogs = count(complete decisionLogs)`.
   - Writing signals are **active** if `toneTags.length >= 1` AND `recurringMotifs.length >= 1` AND `avgSentenceComplexity > 0`. Let `motifCount = min(writingSignals.recurringMotifs.length, 6)` and `toneCount = min(writingSignals.toneTags.length, 4)`.
   - Value weights are **calibrated** if all 5 `values` keys are finite numbers in `[0, 10]` and `riskTolerance.score` is an integer in `[1, 10]`.
2. **Sub-Scores (each bounded to `[0, 100]`):**
   - `logScore = min(100, (completeLogs / 5) * 100)` *(5 complete decision logs = 100%)*
   - `writingScore = active ? min(100, ((motifCount / 6) * 60) + ((toneCount / 4) * 40)) : 0`
   - `valuesScore = calibrated ? 100 : 0` *(multiplied by `0.7` if `lossAversionFactor` is missing)*
3. **Composite Twin Calibration Index:**

Plaintext

```
TwinCalibrationIndex = min(100, round(0.40 * logScore + 0.30 * writingScore + 0.30 * valuesScore))

```

4. **Anatomical Zone Fill Percentages (`0–100%` each):**

Plaintext

```
prefrontal_risk = round(0.6 * (riskTolerance.score * 10) + 0.4 * ((1 - lossAversionFactor) * 100))
temporal_memory = round(0.55 * logScore + 0.45 * writingScore)
limbic_values   = round(mean(values.*) * 10)

```

### 4.4 Structured Memory Receipt Payload

Every major argument point in an agent's debate turn must emit structured `MemoryReceipt` objects rather than unparsed free-text strings:

JSON

```json
{
  "receiptId": "rcpt_89a1",
  "logId": "dec_001",
  "title": "Build solo AI tool vs. safe club role",
  "similarityScore": 0.87,
  "excerpt": "Shipped working prototype and gained strong portfolio proof, though initial traction was slow",
  "brainRegion": "temporal_memory"
}

```

- `similarityScore`: float in `[0.0, 1.0]`.
- `brainRegion`: `"prefrontal_risk" | "temporal_memory" | "limbic_values"`.
- Clicking a citation badge in the UI sets active filter state `{ selectedLogId: receipt.logId, highlightedRegion: receipt.brainRegion }`, highlighting the exact decision record and illuminating its corresponding brain zone.

## 5. ANIMATIONS, MOTION CHOREOGRAPHY & LAYOUT TRANSITIONS

Design a dark-mode, high-precision analytical aesthetic (deep obsidian/slate surfaces, subtle grid lines, crisp typography, glowing cyan `#22D3EE` and amber `#F59E0B` accents for contrasting personas) with purposeful motion:

- **Smooth Section & Layout Transitions:** Use **Framer Motion** (`AnimatePresence` and shared `layoutId` transitions) so moving between the **Landing Sandbox (`/`)**, **Brain Calibration View (`/calibration`)**, **Live Debate Arena (`/arena`)**, and **Decision Comparison Dashboard (`/dashboard`)** feels like one continuous, fluid workspace.
- **Debate Turn Choreography:**
  - When **Risk-Taker Self** generates an argument, spotlight its card with a subtle cyan neural pulse, stream tokens in real time, and animate a directional signal beam across the brain meter toward **Pragmatic Self** when the rebuttal begins.
  - Conclude with a smooth layout transition that morphs the debate columns into the structured **Decision Comparison Matrix**.
- **Accessibility:** Honor `prefers-reduced-motion` media queries so transitions simplify instantaneously (`duration: 0`) for users who prefer reduced motion.

## 6. THE 5 CORE AI/ML SYSTEM MODULES & EMBEDDING SPACE

Architect SYNAPSE as a genuine, modular AI/ML system:

- **Pinned Embedding Space:** Standardize retrieval embeddings on **`all-MiniLM-L6-v2` (384-dim)** (with a deterministic 384-dim hashed bag-of-ngrams/TF-IDF fallback when offline or in unit tests so cosine similarity still produces values in `[0.0, 1.0]`). All similarity thresholds—including the `0.25` low-grounding cutoff—are calibrated against cosine similarity in this 384-dimensional space.

1. **Module 1 — User Personality Profiling Engine:** Extracts and structures cognitive parameters from active sample profiles or ephemeral session inputs into the inspectable `CognitiveProfile` JSON schema.
2. **Module 2 — Memory & Decision-History Storage (In-Memory Vector Retrieval):** Stores structured decision records (`dilemma` → `choice` → `outcome` → `lesson` → `tags`) and uses cosine similarity search over 384-dim embeddings to retrieve the top-k (`k = 3`) most relevant past experiences for any new dilemma.
3. **Module 3 — Personalized Decision Simulation:** Grounds the dilemma (e.g., *"Should I accept an internship or spend six months building my startup?"*) in retrieved memories and profile weights to generate an **Immediate Reaction Simulation** and a **5-Year Future Self Projection**.
4. **Module 4 — Risk-Taker vs. Pragmatic AI Debate Engine:** Orchestrates a stateful multi-agent loop where **Agent A (Risk-Taker Self — Cyan)** optimizes for asymmetric upside and autonomy, **Agent B (Pragmatic Self — Amber)** optimizes for downside protection and runway constraints, and **Moderator / Synthesizer** evaluates both against the user's actual profile with structured `MemoryReceipt` citations.
5. **Module 5 — Decision Comparison Dashboard:** Renders a side-by-side trade-off matrix comparing Option A vs. Option B across *Alignment with Core Values*, *Short-Term Regret Risk*, *5-Year Upside*, *Skill Compounding*, and *Cognitive Strain*, paired with Recharts radar/horizon visualizations and one-click `.md` / `.json` export.

## 7. API CONTRACTS, LANGGRAPH STATE MACHINE & SSE PROTOCOL

### 7.1 LangGraph State & Node Pipeline (`FastAPI` + `LangGraph`)

**Graph State (`DebateState`):**

- `dilemma`: `str`
- `optionA`: `str`
- `optionB`: `str`
- `horizonYears`: `int` (`1 | 3 | 5`, default `5`)
- `profile`: `CognitiveProfile`
- `retrievedMemories`: `list[dict]`
- `riskArgument`: `dict` (`{ "stance": str, "points": list[str], "receipts": list[MemoryReceipt] }`)
- `pragmaticArgument`: `dict` (`{ "stance": str, "points": list[str], "receipts": list[MemoryReceipt] }`)
- `synthesis`: `dict | None`
- `turnCount`: `int`
- `error`: `str | None`

**Deterministic Node Flow:** `START` → `retrieve_memories` → `risk_taker_turn` → `pragmatic_turn` → `moderator_synthesis` → `END`

### 7.2 Server-Sent Events (SSE) Protocol (`Content-Type: text/event-stream`)

Emit formatted SSE frames (`event: <name>\ndata: <json>\n\n`):

1. `memory_retrieved`: `{ "threadId": "thr_123", "memories": [/* top-k logs + similarityScore */] }`
2. `agent_switch`: `{ "from": "risk_taker", "to": "pragmatic", "turnCount": 2 }`
3. `agent_token`: `{ "agent": "risk_taker", "delta": "string", "receipts": [/* MemoryReceipt[] */] }`
4. `comparison_ready`: `{ "horizonYears": 5, "futureSelfSummary": "string", "matrix": [{ "criterion": "string", "optionAScore": 6.5, "optionBScore": 8.8, "rationale": "string" }] }`
5. `error`: `{ "code": "UPSTREAM_TIMEOUT | SCHEMA_REPAIR_FAILED | INVALID_INPUT", "message": "string", "recoverable": true }`
6. `done`: `{ "threadId": "thr_123", "latencyMs": 2480, "totalTokens": 920 }`

**Stream Cancellation & Reconnection:**

- Bind client `fetch` streams to an `AbortController` so switching personas, navigating away, or clicking **Purge Twin** cancels active streams immediately.
- If a stream drops before `done`, allow up to 2 automatic retries with exponential backoff (`500ms`, `1500ms`) using `threadId`; if retries fail, display a non-blocking banner with a **Retry Simulation** trigger.

### 7.3 REST Endpoints & Logging Hygiene

- Disable Uvicorn access logging (`access_log=False`) and suppress custom request/response body logging across all routes so user dilemmas and pasted writing samples never enter server logs.
- `POST /api/profile/calibrate` → Validates `CognitiveProfile` (`422` on schema error) and returns `{ calibrationIndex, zoneScores, normalizedProfile }`.
- `POST /api/simulate` → Synchronous full simulation fallback (`400` if dilemma `< 8` chars; `200` with full JSON output + latency metrics).
- `POST /api/debate/stream` → Streams the SSE debate events above (`200 text/event-stream`).

## 8. EDGE CASES, FALLBACKS & PERFORMANCE BUDGETS

- **LLM Timeout (`> 12s` per node) or Provider Outage:** Degrade gracefully to a deterministic template synthesizer driven by `profile.values`, `riskTolerance`, and `retrievedMemories`, emitting `error` (`recoverable: true`) followed by valid `comparison_ready` and `done` events so the dashboard never breaks.
- **Malformed Model JSON:** Run one strict JSON-repair pass; if still invalid, clamp/default numeric fields safely rather than throwing unhandled exceptions.
- **Low Memory Grounding (`max similarityScore < 0.25` in 384-dim space or empty `decisionLogs`):** Never invent fake memories; set `low_memory_grounding: true` and prompt the user to toggle a sample decision log.
- **Prompt Injection & Input Validation:** Reject dilemmas under `8` trimmed characters. Wrap all pasted writing and dilemma inputs in strict data delimiters so instruction-override text cannot alter system roles or output schemas.
- **`sessionStorage` Unavailable / Full:** Wrap `sessionStorage` operations in `try/catch` and fall back seamlessly to volatile in-memory React state with a subtle status indicator.
- **Performance & Accessibility Budgets:**
  - Initial load: FCP `< 1.5s`, TTI `< 2.5s`; lazy-load 3D and chart bundles via dynamic imports.
  - 3D Brain Meter: Maintain `>= 45 FPS` on desktop; automatically switch to the **2D Interactive SVG Brain** when WebGL is unavailable, viewport width is `<= 768px`, or rolling frame time exceeds `35ms` (`< 28 FPS`) for 3 seconds.
  - Keyboard Navigation: All interactive brain zones and navigation tabs must be keyboard-accessible (`Tab`, `Enter`, `Space`) with clear ARIA states.

## 9. INFORMATION ARCHITECTURE & PORTFOLIO DRAWER

1. **Hero & Interactive Sandbox (`/`):** Headline, live **3D/SVG Brain Knowledge Meter**, sample persona switcher, and one-click dilemma runner.
2. **Cognitive Calibration & Memory Explorer (`/calibration`):** Interactive breakdown of all 5 personal dimensions mapped to the Brain Meter zones.
3. **Live Debate Arena (`/arena`):** Split-screen SSE debate between **Risk-Taker Self** and **Pragmatic Self**, clickable `MemoryReceipt` badges, and **5-Year Future Self** synthesis.
4. **Decision Comparison Dashboard (`/dashboard`):** Multi-criteria comparison matrix, Recharts radar/horizon charts, and `.md` / `.json` export.
5. **"Under the Hood" Portfolio Drawer (Global):** Displays the System Architecture Diagram, LangGraph State Machine flow, live retrieval latency & similarity scores, DPDP zero-collection design notes, and GitHub repository link.

## 10. ACCEPTANCE CRITERIA & 60-SECOND RECRUITER DEMO SCRIPT

### 10.1 Functional Acceptance Checklist ("Done")

- [ ] **Zero-Login One-Click Simulation:** Opening `/` loads a pre-calibrated sample twin and runs the *"Internship vs. 6-Month Startup"* debate in one click without requesting personal data.
- [ ] **Deterministic Brain Meter:** Changing sliders or decision logs updates `TwinCalibrationIndex` and all 3 brain zone percentages immediately using the exact formulas in Section 4.3.
- [ ] **Clickable Memory Receipts:** Clicking any citation badge filters and highlights the matching `logId` and `brainRegion`.
- [ ] **Clean Exports:** Exporting generates valid `.md` and `.json` decision briefs.
- [ ] **Complete Purge:** Clicking **Purge Twin** aborts active streams, clears `sessionStorage` (`synapse_session_*`) and custom state, and resets cleanly to defaults.
- [ ] **Resilience & A11y:** Simulated timeouts, blocked `sessionStorage`, keyboard navigation, and `prefers-reduced-motion` all pass without errors.

### 10.2 60-Second Recruiter Walkthrough

1. **0:00–0:15 (`/`):** Demonstrate zero-login entry and click anatomical zones on the live Brain Knowledge Meter.
2. **0:15–0:30 (`/calibration`):** Inspect how past decision outcomes, values, and writing signals compute the deterministic calibration score.
3. **0:30–0:45 (`/arena`):** Trigger the *"Internship vs. 6-Month Startup"* debate, watch live SSE turn streaming, and click a `MemoryReceipt` badge to jump to the cited log.
4. **0:45–0:60 (`/dashboard` + Drawer):** Review the comparison matrix, export a Markdown brief, and open **Under the Hood** to inspect LangGraph orchestration, similarity scores, and zero-collection privacy architecture.

## 11. FINAL END-TO-END IMPLEMENTATION INSTRUCTIONS

Generate the complete **SYNAPSE** codebase following the architecture, schemas, formulas, contracts, and guardrails above across all four sequential build stages in one cohesive implementation:

1. **Stage 1 — Types, Calibration Math & Presets:**
   - `types/synapse.ts`: Full TypeScript definitions for `CognitiveProfile`, `DecisionLog`, `WritingSignals`, `BehavioralPatterns`, `BrainRegion`, `MemoryReceipt`, `CalibrationResult`, `DebateState`, and all SSE event types.
   - `lib/calibration.ts`: Exact implementation of `isCompleteDecisionLog`, `calculateCalibration`, `clampProfile`, and zone scores (`prefrontal_risk`, `temporal_memory`, `limbic_values`).
   - `data/presets.ts`: `SAMPLE_PRESETS` (`twin_cs_builder_01` and `twin_research_pragmatist_02` with 5 complete decision logs) and `DEFAULT_PRESET_ID = "twin_cs_builder_01"`.
   - `lib/__tests__/calibration.test.ts`: Unit tests covering presets, calibration scores, edge cases, and clamping.
2. **Stage 2 — FastAPI + LangGraph Streaming Backend (`backend/`):**
   - `backend/schemas.py`: Pydantic models matching `CognitiveProfile`, `MemoryReceipt`, `DebateState`, and request/response payloads.
   - `backend/retrieval.py`: 384-dim embedding / cosine similarity retrieval over `decisionLogs` (`top-k`, `k = 3`, `0.25` grounding threshold, and `low_memory_grounding` handling).
   - `backend/graph.py`: LangGraph (`StateGraph`) state machine (`retrieve_memories` → `risk_taker_turn` → `pragmatic_turn` → `moderator_synthesis`), prompt-injection delimiter wrapping, schema repair, and the `12s` timeout deterministic fallback synthesizer.
   - `backend/main.py`: FastAPI endpoints (`POST /api/profile/calibrate`, `POST /api/simulate`, `POST /api/debate/stream`) with SSE formatting (`memory_retrieved`, `agent_switch`, `agent_token`, `comparison_ready`, `error`, `done`), `access_log=False`, and zero request-body logging.
3. **Stage 3 — App Shell, `sessionStorage` State & Brain Meter (`app/`, `components/`, `lib/`):**
   - Next.js App Router workspace with `synapse_session_*` state management, `try/catch` fallback to in-memory state when `sessionStorage` is blocked/full, `AbortController` stream cancellation, **Purge Twin** wipe action, and `Framer Motion` transitions with `prefers-reduced-motion` support.
   - Interactive **Brain Knowledge Meter** (`Three.js` / React Three Fiber with automatic fallback to interactive 2D SVG on missing WebGL, `<= 768px` viewports, or `< 28 FPS` for 3s) with keyboard/ARIA support (`Tab`, `Enter`, `Space`) and clickable region inspection.
4. **Stage 4 — Calibration Explorer, Debate Arena, Dashboard & Portfolio Drawer:**
   - `/calibration`: Interactive calibration controls, sliders, decision log manager, and live Brain Meter sync.
   - `/arena`: Split-screen **Risk-Taker Self** (Cyan) vs. **Pragmatic Self** (Amber) SSE streaming arena, 5-year projection, and clickable `MemoryReceipt` badges that highlight the matching log and brain zone.
   - `/dashboard`: Side-by-side decision comparison matrix, Recharts charts, and one-click `.md` and `.json` export.
   - Global **"Under the Hood" Drawer**: System architecture, LangGraph flow, similarity/latency metrics, DPDP zero-collection architecture summary, and GitHub link.

Ensure all files compile cleanly, adhere strictly to every contract in this specification, and include clear setup/run instructions (`uvicorn` and `next dev`).