# SYNAPSE — Cognitive Digital Twin & Decision Simulator

SYNAPSE is a sample-first, privacy-minded decision-support sandbox. It uses an inspectable cognitive profile, retrieves relevant sample decision memories, stages a Risk-Taker vs Pragmatic debate, and produces a structured decision comparison.

> **Important:** SYNAPSE is an experimental decision-support simulator, not a scientifically validated model of a person and not a predictor of the future. Its scores are heuristic, not objective measures of life outcomes.

## Architecture
- `frontend/`: Next.js App Router, TypeScript, Framer Motion, Recharts, interactive SVG Brain Meter.
- `backend/`: FastAPI, Pydantic, LangGraph orchestration, in-memory vector retrieval.
- `SPEC.md`: supplied SYNAPSE v4.0 specification.

## Privacy model
- No login, account, database, analytics SDK, or persistent server-side profile store is included.
- Custom browser state is held in React memory and `sessionStorage` under `synapse_session_*`. Browser session storage is tab-scoped and normally discarded when that tab session ends.
- Running a simulation sends the active dilemma and profile to the configured backend for transient processing. In local development the backend runs on `127.0.0.1`; a deployed backend operator can still process transient request data. Do not describe this as “data never leaves the browser.”
- Uvicorn access logging is disabled and application code does not log request/response bodies.
- The default debate engine is deterministic and does not call an external LLM provider. No API key is required.
- `Purge Twin` aborts active streams, removes app `sessionStorage` keys, and resets the profile in the current tab.

This is a DPDP-minded engineering design, not a legal compliance certification. Obtain appropriate legal/privacy review before production deployment.

## Requirements
- Node.js 20.9+ and npm. Your Node.js 26 installation is above the documented minimum; use an active LTS line if you encounter toolchain-specific issues.
- Python 3.11–3.13 recommended. Python 3.14 may work as dependencies add support; if installation fails, install Python 3.12 and use `py -3.12`.
- Git.

## Run locally

### Backend
From the repository root:
```powershell
cd backend
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --no-access-log
```
If only Python 3.14 is installed, you can try `python -m venv .venv`; compatibility depends on the resolved dependency wheels.

API health: http://127.0.0.1:8000/health

### Frontend
Open a second terminal at the repository root:
```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```
Open http://localhost:3000.

### Tests
```powershell
cd frontend
npm test
```
```powershell
cd backend
pytest
```

## Embeddings
The backend always returns 384-dimensional embeddings. By default it uses a deterministic hashed n-gram fallback with no model download or outbound call. To use Sentence Transformers locally:
```powershell
pip install -r requirements-embeddings.txt
$env:SYNAPSE_USE_MINILM="1"
```
The first model load may download `sentence-transformers/all-MiniLM-L6-v2`. This is optional.

## Git safety
Never commit `.env`, API keys, real writing samples, or personal decision histories. Presets in this repository are fictional demo data.
