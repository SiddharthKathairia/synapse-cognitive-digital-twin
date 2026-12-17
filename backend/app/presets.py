from .schemas import CognitiveProfile

SAMPLE_PRESETS = [
    CognitiveProfile.model_validate({
        "twinId": "twin_cs_builder_01", "profileName": "Final-Year CS Builder", "isSamplePreset": True,
        "values": {"autonomy": 8.5, "financialSecurity": 4.5, "technicalMastery": 9.0, "careerPrestige": 5.0, "impactScale": 8.0},
        "riskTolerance": {"score": 8, "lossAversionFactor": 0.35},
        "writingSignals": {"toneTags": ["direct", "analytical", "high-conviction"], "avgSentenceComplexity": 18.4, "recurringMotifs": ["shipping fast", "asymmetric bets", "avoiding stagnation"]},
        "behavioralPatterns": {"decisionSpeed": "fast-iterative", "ambiguityTolerance": "high", "defaultFallbackUnderStress": "build-and-test"},
        "decisionLogs": [{
            "id": "dec_001", "dilemma": "Join safe campus club role vs. build solo AI tool for 3 months",
            "choice": "Built solo AI tool for 3 months",
            "outcome": "Shipped working prototype and gained strong portfolio proof, though initial traction was slow",
            "lesson": "High-autonomy building compounds skills faster than passive roles when runway allows",
            "tags": ["autonomy", "building", "career"]
        }]
    }),
    CognitiveProfile.model_validate({
        "twinId": "twin_research_pragmatist_02", "profileName": "Research & Systems Pragmatist", "isSamplePreset": True,
        "values": {"autonomy": 7.0, "financialSecurity": 7.5, "technicalMastery": 9.5, "careerPrestige": 6.5, "impactScale": 7.5},
        "riskTolerance": {"score": 5, "lossAversionFactor": 0.62},
        "writingSignals": {"toneTags": ["measured", "empirical", "structured"], "avgSentenceComplexity": 21.2, "recurringMotifs": ["verifiable benchmarks", "runway protection", "deep fundamentals"]},
        "behavioralPatterns": {"decisionSpeed": "deliberate-validated", "ambiguityTolerance": "moderate", "defaultFallbackUnderStress": "benchmark-and-scope"},
        "decisionLogs": [
            {"id": "rp_001", "dilemma": "Publish quick benchmark blog vs. run 3-week ablation study first", "choice": "Ran full 3-week ablation study before publishing", "outcome": "Caught an evaluation leak early and earned stronger technical credibility", "lesson": "Empirical rigor prevents false confidence even when delaying initial visibility", "tags": ["benchmarks", "rigor", "research"]},
            {"id": "rp_002", "dilemma": "Take paid systems engineering contract vs. unpaid open-source core work", "choice": "Took paid systems contract for 4 months while contributing on weekends", "outcome": "Secured financial runway and learned production observability under SLA pressure", "lesson": "Paid constraints can fund sustainable independence if scope stays bounded", "tags": ["runway", "systems", "career"]},
            {"id": "rp_003", "dilemma": "Adopt heavy distributed framework vs. single-node modular service for MVP", "choice": "Built modular single-node service with clean interfaces", "outcome": "Shipped two weeks early with low operational overhead and clear migration seams", "lesson": "Match architectural complexity to actual scale rather than hypothetical load", "tags": ["architecture", "pragmatism", "delivery"]},
            {"id": "rp_004", "dilemma": "Join fast-moving startup team with equity vs. established lab/platform team", "choice": "Joined established platform team with mentorship and clear ownership", "outcome": "Gained deep debugging habits and steady income, though product pivots were slower", "lesson": "Strong engineering mentorship compounds early-career judgment reliably", "tags": ["mentorship", "stability", "growth"]},
            {"id": "rp_005", "dilemma": "Rewrite legacy parser from scratch vs. incremental refactor with regression tests", "choice": "Incremental refactor guarded by golden test fixtures", "outcome": "Zero regressions across releases and full refactor completed in five sprints", "lesson": "Incremental change with test safety beats big-bang rewrites on live codebases", "tags": ["refactoring", "testing", "risk"]}
        ]
    })
]
DEFAULT_PRESET_ID = "twin_cs_builder_01"
