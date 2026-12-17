from app.presets import SAMPLE_PRESETS
from app.calibration import calculate_calibration, is_complete_decision_log, clamp_profile

def test_research_pragmatist_has_five_complete_logs_and_full_log_score():
    profile = SAMPLE_PRESETS[1]
    result = calculate_calibration(profile)
    assert result["subScores"]["logScore"] == 100.0
    assert len(profile.decisionLogs) == 5
    assert all(is_complete_decision_log(log) for log in profile.decisionLogs)

def test_builder_preset_calibration_is_deterministic():
    profile = SAMPLE_PRESETS[0]
    assert calculate_calibration(profile) == calculate_calibration(profile)
    assert calculate_calibration(profile)["calibrationIndex"] == 56

def test_incomplete_log_is_not_counted():
    profile = SAMPLE_PRESETS[0].model_dump()
    profile["decisionLogs"].append({
        "id": "short", "dilemma": "tiny", "choice": "no",
        "outcome": "bad", "lesson": "short", "tags": []
    })
    assert calculate_calibration(profile)["subScores"]["logScore"] == 20.0

def test_missing_loss_factor_applies_seventy_percent_values_score():
    profile = SAMPLE_PRESETS[0].model_dump()
    profile["riskTolerance"]["lossAversionFactor"] = None
    assert calculate_calibration(profile)["subScores"]["valuesScore"] == 70.0

def test_clamp_bounds_values_and_risk():
    profile = SAMPLE_PRESETS[0].model_dump()
    profile["values"]["autonomy"] = 99
    profile["riskTolerance"]["score"] = 99
    clamped = clamp_profile(profile)
    assert clamped["values"]["autonomy"] == 10
    assert clamped["riskTolerance"]["score"] == 10
