from __future__ import annotations
import asyncio
import json
import os
import time
import uuid
from typing import AsyncIterator
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from .schemas import CognitiveProfile, SimulationRequest
from .calibration import calculate_calibration, clamp_profile
from .graph import run_debate

app = FastAPI(title="SYNAPSE API", version="4.0.0", docs_url="/docs", redoc_url=None)
origins = [x.strip() for x in os.getenv(
    "SYNAPSE_ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
).split(",") if x.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Accept"],
)


@app.exception_handler(RequestValidationError)
async def validation_error_handler(request: Request, exc: RequestValidationError):
    errors = exc.errors()
    is_short_dilemma = any(
        "dilemma" in tuple(str(part) for part in error.get("loc", ()))
        and "at least 8" in str(error.get("msg", ""))
        for error in errors
    )
    return JSONResponse(status_code=400 if is_short_dilemma else 422, content={"detail": errors})

@app.get("/health")
async def health():
    return {"status": "ok", "service": "synapse-api", "version": "4.0.0"}

@app.post("/api/profile/calibrate")
async def calibrate(profile: CognitiveProfile):
    result = calculate_calibration(profile)
    result["normalizedProfile"] = clamp_profile(profile)
    return result

def _sse(event: str, data: dict) -> str:
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    return f"event: {event}\ndata: {payload}\n\n"

def _result(request: SimulationRequest, state: dict, elapsed: int) -> dict:
    calibration = calculate_calibration(request.profile)
    return {
        "threadId": state.get("threadId", f"thr_{uuid.uuid4().hex[:10]}"),
        "calibrationIndex": calibration["calibrationIndex"],
        "low_memory_grounding": state.get("low_memory_grounding", False),
        "retrievedMemories": state.get("retrievedMemories", []),
        "riskArgument": state.get("riskArgument", {}),
        "pragmaticArgument": state.get("pragmaticArgument", {}),
        "futureSelfSummary": (state.get("synthesis") or {}).get("futureSelfSummary", ""),
        "matrix": (state.get("synthesis") or {}).get("matrix", []),
        "latencyMs": elapsed,
    }

@app.post("/api/simulate")
async def simulate(request: SimulationRequest):
    started = time.perf_counter()
    try:
        state = await asyncio.wait_for(asyncio.to_thread(run_debate, request.model_dump()), timeout=12.0)
        return _result(request, state, int((time.perf_counter() - started) * 1000))
    except asyncio.TimeoutError:
        return JSONResponse(status_code=503, content={
            "code": "UPSTREAM_TIMEOUT", "recoverable": True,
            "message": "Simulation exceeded the 12-second processing budget. Please retry."
        })

@app.post("/api/debate/stream")
async def debate_stream(request: SimulationRequest):
    started = time.perf_counter()
    thread_id = f"thr_{uuid.uuid4().hex[:10]}"

    async def events() -> AsyncIterator[str]:
        try:
            state = await asyncio.wait_for(asyncio.to_thread(run_debate, request.model_dump()), timeout=12.0)
            memories = state.get("retrievedMemories", [])
            yield _sse("memory_retrieved", {
                "threadId": thread_id,
                "memories": memories,
                "low_memory_grounding": state.get("low_memory_grounding", False),
            })
            risk = state.get("riskArgument", {})
            for point in risk.get("points", []):
                for start in range(0, len(point), 22):
                    yield _sse("agent_token", {"agent": "risk_taker", "delta": point[start:start+22] + " ", "receipts": risk.get("receipts", [])})
                    await asyncio.sleep(0.015)
            yield _sse("agent_switch", {"from": "risk_taker", "to": "pragmatic", "turnCount": 2})
            pragmatic = state.get("pragmaticArgument", {})
            for point in pragmatic.get("points", []):
                for start in range(0, len(point), 22):
                    yield _sse("agent_token", {"agent": "pragmatic", "delta": point[start:start+22] + " ", "receipts": pragmatic.get("receipts", [])})
                    await asyncio.sleep(0.015)
            synthesis = state.get("synthesis") or {}
            yield _sse("comparison_ready", {
                "horizonYears": request.horizonYears,
                "futureSelfSummary": synthesis.get("futureSelfSummary", ""),
                "matrix": synthesis.get("matrix", []),
                "low_memory_grounding": state.get("low_memory_grounding", False),
            })
            elapsed = int((time.perf_counter() - started) * 1000)
            total_tokens = (sum(len(" ".join(x.get("points", []))) for x in (risk, pragmatic))) // 4
            yield _sse("done", {"threadId": thread_id, "latencyMs": elapsed, "totalTokens": total_tokens})
        except asyncio.TimeoutError:
            yield _sse("error", {"code": "UPSTREAM_TIMEOUT", "message": "Debate exceeded the processing budget.", "recoverable": True})
            yield _sse("comparison_ready", {"horizonYears": request.horizonYears, "futureSelfSummary": "The simulation timed out. Retry to generate a comparison.", "matrix": [], "low_memory_grounding": True})
            yield _sse("done", {"threadId": thread_id, "latencyMs": int((time.perf_counter()-started)*1000), "totalTokens": 0})
        except asyncio.CancelledError:
            raise
        except Exception:
            # Deliberately omit exception text and request data from the response.
            yield _sse("error", {"code": "SIMULATION_FAILED", "message": "The debate could not be completed. Check the backend process and retry.", "recoverable": True})

    return StreamingResponse(events(), media_type="text/event-stream", headers={
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
        "Connection": "keep-alive",
    })

@app.middleware("http")
async def privacy_headers(request: Request, call_next):
    # Do not read, copy, trace, or log request bodies in middleware.
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "no-referrer"
    return response
