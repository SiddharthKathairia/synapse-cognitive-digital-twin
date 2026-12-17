# SYNAPSE repository instructions for coding agents

1. Read `SPEC.md` before changing architecture or contracts. Treat its v4.0 schemas, formulas, SSE event names and routes as the source of truth.
2. Work in small, testable steps. Do not regenerate the whole repository or overwrite working files without inspecting them first.
3. Keep `frontend/data/presets.ts` and `backend/app/presets.py` in sync. The Research & Systems Pragmatist preset must have five complete decision logs.
4. Keep calibration math identical in TypeScript and Python. Run the calibration tests after changes.
5. The default debate implementation is a deterministic, profile-grounded LangGraph baseline. Do not claim that it is an LLM or a validated human digital twin. Optional external LLM support must be opt-in and accompanied by clear disclosure before any user data is sent to a third party.
6. Never add accounts, analytics, persistent profile databases, request-body logging, or telemetry without revising the privacy design and obtaining explicit product approval.
7. Do not commit `.env`, API keys, personal writing samples, or real personal decision histories. Sample presets are fictional.
8. Keep all custom session values under `synapse_session_*` in `sessionStorage` with in-memory fallback. `Purge Twin` must abort streams and clear those keys.
9. Preserve keyboard access and `prefers-reduced-motion` support.
10. Before declaring a stage complete, run the relevant tests and report exactly what was and was not verified.
