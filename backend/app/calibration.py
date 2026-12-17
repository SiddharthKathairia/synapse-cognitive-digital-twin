from __future__ import annotations
from statistics import mean
from typing import Any

VALUE_KEYS = ("autonomy", "financialSecurity", "technicalMastery", "careerPrestige", "impactScale")

def is_complete_decision_log(log: Any) -> bool:
    """A log is complete if four narrative fields each contain >=5 trimmed characters."""
    getter = log.get if isinstance(log, dict) else lambda key, default=None: getattr(log, key, default)
    return all(isinstance(getter(key), str) and len(getter(key).strip()) >= 5
               for key in ("dilemma", "choice", "outcome", "lesson"))

def calculate_calibration(profile: Any) -> dict:
    data = profile.model_dump() if hasattr(profile, "model_dump") else profile
    logs = data.get("decisionLogs", [])
    complete_logs = sum(1 for item in logs if is_complete_decision_log(item))
    log_score = min(100.0, (complete_logs / 5) * 100.0)

    writing = data["writingSignals"]
    active = (len(writing.get("toneTags", [])) >= 1
              and len(writing.get("recurringMotifs", [])) >= 1
              and float(writing.get("avgSentenceComplexity", 0)) > 0)
    motif_count = min(len(writing.get("recurringMotifs", [])), 6)
    tone_count = min(len(writing.get("toneTags", [])), 4)
    writing_score = min(100.0, (motif_count / 6 * 60) + (tone_count / 4 * 40)) if active else 0.0

    values = data["values"]
    risk = data["riskTolerance"]
    calibrated = all(isinstance(values.get(k), (int, float)) and 0 <= values[k] <= 10 for k in VALUE_KEYS)
    calibrated = calibrated and isinstance(risk.get("score"), int) and 1 <= risk["score"] <= 10
    loss_missing = risk.get("lossAversionFactor") is None
    values_score = (70.0 if loss_missing else 100.0) if calibrated else 0.0

    index = min(100, round(0.40 * log_score + 0.30 * writing_score + 0.30 * values_score))
    loss = 0.5 if loss_missing else float(risk["lossAversionFactor"])
    zones = {
        "prefrontal_risk": round(0.6 * (risk["score"] * 10) + 0.4 * ((1 - loss) * 100)),
        "temporal_memory": round(0.55 * log_score + 0.45 * writing_score),
        "limbic_values": round(mean(float(values[k]) for k in VALUE_KEYS) * 10),
    }
    return {"calibrationIndex": index,
            "subScores": {"logScore": log_score, "writingScore": writing_score, "valuesScore": values_score},
            "zoneScores": zones}

def clamp_profile(profile: Any) -> dict:
    data = profile.model_dump() if hasattr(profile, "model_dump") else dict(profile)
    values = data.get("values", {})
    for key in VALUE_KEYS:
        try:
            number = float(values.get(key, 0))
        except (TypeError, ValueError):
            number = 0.0
        values[key] = round(min(10.0, max(0.0, number)) * 2) / 2
    risk = data.setdefault("riskTolerance", {})
    try:
        risk["score"] = int(round(min(10, max(1, float(risk.get("score", 5))))))
    except (TypeError, ValueError):
        risk["score"] = 5
    loss = risk.get("lossAversionFactor")
    if loss is None:
        risk["lossAversionFactor"] = 0.5
    else:
        try:
            risk["lossAversionFactor"] = min(1.0, max(0.0, float(loss)))
        except (TypeError, ValueError):
            risk["lossAversionFactor"] = 0.5
    data["values"] = values
    data["riskTolerance"] = risk
    data["decisionLogs"] = data.get("decisionLogs", [])[:25]
    return data
