from __future__ import annotations
import uuid
from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from .retrieval import retrieve_top_k

class DebateState(TypedDict, total=False):
    threadId: str
    dilemma: str
    optionA: str
    optionB: str
    horizonYears: int
    profile: dict
    retrievedMemories: list[dict]
    low_memory_grounding: bool
    riskArgument: dict
    pragmaticArgument: dict
    synthesis: dict | None
    turnCount: int
    error: str | None

def _receipts(memories: list[dict], region: str = "temporal_memory") -> list[dict]:
    return [{
        "receiptId": f"rcpt_{uuid.uuid4().hex[:8]}",
        "logId": item["id"],
        "title": item["dilemma"][:100],
        "similarityScore": float(item["similarityScore"]),
        "excerpt": item["outcome"][:220],
        "brainRegion": region,
    } for item in memories if float(item.get("similarityScore", 0)) >= 0.25]

def retrieve_memories(state: DebateState) -> dict:
    profile = state["profile"]
    memories = retrieve_top_k(state["dilemma"], profile.get("decisionLogs", []), k=3)
    grounded = [memory for memory in memories if float(memory["similarityScore"]) >= 0.25]
    return {
        "retrievedMemories": memories,
        "low_memory_grounding": not bool(grounded),
        "threadId": state.get("threadId", f"thr_{uuid.uuid4().hex[:10]}"),
    }

def risk_taker_turn(state: DebateState) -> dict:
    profile = state["profile"]
    values = profile["values"]
    risk = profile["riskTolerance"]["score"]
    memories = [m for m in state.get("retrievedMemories", []) if m["similarityScore"] >= 0.25][:3]
    memory_line = (
        f" A related past choice was “{memories[0]['choice']}”; its recorded outcome was “{memories[0]['outcome']}”."
        if memories else
        " No sufficiently similar past decision was retrieved, so this view is based on profile weights rather than invented memories."
    )
    points = [
        f"Your autonomy priority is {values['autonomy']}/10 and risk appetite is {risk}/10. The upside and learning potential of {state['optionB']} deserve serious consideration.",
        f"{state['optionB']} may create faster ownership, skill compounding and asymmetric upside if you set a short validation checkpoint.",
        f"Bound the downside: define a time-box, measurable milestone and fallback before committing.{memory_line}",
    ]
    return {"riskArgument": {
        "stance": "Prefer a bounded experiment that preserves upside and autonomy.",
        "points": points, "receipts": _receipts(memories)
    }, "turnCount": 1}

def pragmatic_turn(state: DebateState) -> dict:
    profile = state["profile"]
    values = profile["values"]
    risk = profile["riskTolerance"]["score"]
    loss = profile["riskTolerance"].get("lossAversionFactor", 0.5)
    memories = [m for m in state.get("retrievedMemories", []) if m["similarityScore"] >= 0.25][:3]
    memory_line = (
        f" A related recorded lesson is: “{memories[0]['lesson']}”."
        if memories else
        " No strong matching memory was found, so this caution comes from the profile's downside sensitivity."
    )
    points = [
        f"Your financial-security priority is {values['financialSecurity']}/10, loss-aversion factor is {loss:.2f}, and risk appetite is {risk}/10. Downside protection is therefore relevant.",
        f"{state['optionA']} can provide structure, feedback and a more predictable runway while you validate the alternative in a smaller scope.",
        f"Do not compare a known opportunity with an unvalidated outcome as though both were equally certain. Define what evidence would justify switching.{memory_line}",
    ]
    return {"pragmaticArgument": {
        "stance": "Prefer preserving runway while validating the alternative with evidence.",
        "points": points, "receipts": _receipts(memories)
    }, "turnCount": 2}

def moderator_synthesis(state: DebateState) -> dict:
    values = state["profile"]["values"]
    risk = state["profile"]["riskTolerance"]["score"]
    loss = state["profile"]["riskTolerance"].get("lossAversionFactor", 0.5)
    option_a, option_b = state["optionA"], state["optionB"]
    rows = [
        ("Alignment with Core Values",
         values["financialSecurity"] * .45 + values["careerPrestige"] * .15 + values["technicalMastery"] * .4,
         values["autonomy"] * .35 + values["impactScale"] * .25 + values["technicalMastery"] * .4),
        ("Short-Term Regret Risk", 2 + risk * .25 + loss * 3, 2 + risk * .55 + loss * 2),
        ("5-Year Upside", 4 + values["careerPrestige"] * .3 + values["financialSecurity"] * .2,
         3 + values["impactScale"] * .35 + values["autonomy"] * .3),
        ("Skill Compounding", 4 + values["technicalMastery"] * .45,
         4 + values["technicalMastery"] * .5 + values["autonomy"] * .1),
        ("Cognitive Strain", 3 + risk * .2 + loss * 2, 3 + risk * .3 + loss * 2.5),
    ]
    matrix = [{
        "criterion": name,
        "optionAScore": round(min(10, max(0, float(a))), 1),
        "optionBScore": round(min(10, max(0, float(b))), 1),
        "rationale": "Profile-weighted heuristic, not a probability. Confirm real constraints, evidence and personal circumstances."
    } for name, a, b in rows]
    horizon = state.get("horizonYears", 5)
    summary = (
        f"Across a {horizon}-year lens, the central trade-off is the structure and runway of “{option_a}” "
        f"versus the autonomy and potential learning upside of “{option_b}”. Your current profile gives weight "
        f"to technical mastery ({values['technicalMastery']}/10), autonomy ({values['autonomy']}/10), and "
        f"financial security ({values['financialSecurity']}/10). A reversible experiment with an explicit "
        f"checkpoint may preserve learning while limiting downside. This is a scenario for reflection, not a forecast."
    )
    return {"synthesis": {"futureSelfSummary": summary, "matrix": matrix}, "turnCount": 3}

def build_graph():
    builder = StateGraph(DebateState)
    builder.add_node("retrieve_memories", retrieve_memories)
    builder.add_node("risk_taker_turn", risk_taker_turn)
    builder.add_node("pragmatic_turn", pragmatic_turn)
    builder.add_node("moderator_synthesis", moderator_synthesis)
    builder.add_edge(START, "retrieve_memories")
    builder.add_edge("retrieve_memories", "risk_taker_turn")
    builder.add_edge("risk_taker_turn", "pragmatic_turn")
    builder.add_edge("pragmatic_turn", "moderator_synthesis")
    builder.add_edge("moderator_synthesis", END)
    return builder.compile()

_GRAPH = None
def run_debate(request: dict) -> dict:
    global _GRAPH
    if _GRAPH is None:
        _GRAPH = build_graph()
    state: DebateState = {
        "threadId": f"thr_{uuid.uuid4().hex[:10]}",
        "dilemma": request["dilemma"],
        "optionA": request["optionA"],
        "optionB": request["optionB"],
        "horizonYears": request.get("horizonYears", 5),
        "profile": request["profile"],
        "retrievedMemories": [],
        "riskArgument": {},
        "pragmaticArgument": {},
        "synthesis": None,
        "turnCount": 0,
        "error": None,
    }
    return _GRAPH.invoke(state)
