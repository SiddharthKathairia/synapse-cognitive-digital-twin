from __future__ import annotations
from typing import Literal
from pydantic import BaseModel, Field, ConfigDict, field_validator

BrainRegion = Literal["prefrontal_risk", "temporal_memory", "limbic_values"]

class DecisionLog(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: str = Field(min_length=1)
    dilemma: str = Field(min_length=1)
    choice: str = Field(min_length=1)
    outcome: str = Field(min_length=1)
    lesson: str = Field(min_length=1)
    tags: list[str] = Field(default_factory=list)

class WritingSignals(BaseModel):
    toneTags: list[str] = Field(min_length=1, max_length=6)
    avgSentenceComplexity: float = Field(ge=1, le=60)
    recurringMotifs: list[str] = Field(min_length=1, max_length=8)

class BehavioralPatterns(BaseModel):
    decisionSpeed: str
    ambiguityTolerance: str
    defaultFallbackUnderStress: str

class Values(BaseModel):
    autonomy: float = Field(ge=0, le=10)
    financialSecurity: float = Field(ge=0, le=10)
    technicalMastery: float = Field(ge=0, le=10)
    careerPrestige: float = Field(ge=0, le=10)
    impactScale: float = Field(ge=0, le=10)

class RiskTolerance(BaseModel):
    score: int = Field(ge=1, le=10)
    lossAversionFactor: float | None = Field(default=None, ge=0, le=1)

class CognitiveProfile(BaseModel):
    model_config = ConfigDict(extra="forbid")
    twinId: str
    profileName: str
    isSamplePreset: bool = False
    values: Values
    riskTolerance: RiskTolerance
    writingSignals: WritingSignals
    behavioralPatterns: BehavioralPatterns
    decisionLogs: list[DecisionLog] = Field(default_factory=list, max_length=25)

class MemoryReceipt(BaseModel):
    receiptId: str
    logId: str
    title: str
    similarityScore: float = Field(ge=0, le=1)
    excerpt: str
    brainRegion: BrainRegion

class SimulationRequest(BaseModel):
    dilemma: str = Field(min_length=8, max_length=4000)
    optionA: str = Field(min_length=1, max_length=500)
    optionB: str = Field(min_length=1, max_length=500)
    horizonYears: Literal[1, 3, 5] = 5
    profile: CognitiveProfile

    @field_validator("dilemma")
    @classmethod
    def trimmed_dilemma_minimum(cls, value: str) -> str:
        if len(value.strip()) < 8:
            raise ValueError("Dilemma must contain at least 8 non-whitespace characters.")
        return value.strip()


class DebateStateModel(BaseModel):
    dilemma: str
    optionA: str
    optionB: str
    horizonYears: Literal[1, 3, 5] = 5
    profile: CognitiveProfile
    retrievedMemories: list[dict] = Field(default_factory=list)
    riskArgument: dict = Field(default_factory=dict)
    pragmaticArgument: dict = Field(default_factory=dict)
    synthesis: dict | None = None
    turnCount: int = 0
    error: str | None = None

class CalibrationResponse(BaseModel):
    calibrationIndex: int
    subScores: dict[str, float]
    zoneScores: dict[str, int]
    normalizedProfile: CognitiveProfile

class SimulationResponse(BaseModel):
    threadId: str
    calibrationIndex: int
    low_memory_grounding: bool
    retrievedMemories: list[dict]
    riskArgument: DebateArgument
    pragmaticArgument: DebateArgument
    futureSelfSummary: str
    matrix: list[MatrixRow]
    latencyMs: int

class DebateArgument(BaseModel):
    stance: str
    points: list[str]
    receipts: list[MemoryReceipt]

class MatrixRow(BaseModel):
    criterion: str
    optionAScore: float = Field(ge=0, le=10)
    optionBScore: float = Field(ge=0, le=10)
    rationale: str
