export type BrainRegion = "prefrontal_risk" | "temporal_memory" | "limbic_values";
export interface DecisionLog { id: string; dilemma: string; choice: string; outcome: string; lesson: string; tags: string[]; }
export interface WritingSignals { toneTags: string[]; avgSentenceComplexity: number; recurringMotifs: string[]; }
export interface BehavioralPatterns { decisionSpeed: string; ambiguityTolerance: string; defaultFallbackUnderStress: string; }
export interface CognitiveProfile {
  twinId: string; profileName: string; isSamplePreset: boolean;
  values: { autonomy: number; financialSecurity: number; technicalMastery: number; careerPrestige: number; impactScale: number };
  riskTolerance: { score: number; lossAversionFactor?: number };
  writingSignals: WritingSignals; behavioralPatterns: BehavioralPatterns; decisionLogs: DecisionLog[];
}
export interface MemoryReceipt { receiptId: string; logId: string; title: string; similarityScore: number; excerpt: string; brainRegion: BrainRegion; }
export interface CalibrationResult {
  calibrationIndex: number;
  subScores: { logScore: number; writingScore: number; valuesScore: number };
  zoneScores: Record<BrainRegion, number>;
  normalizedProfile: CognitiveProfile;
}
export interface DebateArgument { stance: string; points: string[]; receipts: MemoryReceipt[]; }
export interface MatrixRow { criterion: string; optionAScore: number; optionBScore: number; rationale: string; }

export interface DebateState {
  dilemma: string;
  optionA: string;
  optionB: string;
  horizonYears: 1 | 3 | 5;
  profile: CognitiveProfile;
  retrievedMemories: Array<DecisionLog & { similarityScore: number }>;
  riskArgument: DebateArgument;
  pragmaticArgument: DebateArgument;
  synthesis: { futureSelfSummary: string; matrix: MatrixRow[] } | null;
  turnCount: number;
  error: string | null;
}
export interface SimulationRequest { dilemma: string; optionA: string; optionB: string; horizonYears: 1 | 3 | 5; profile: CognitiveProfile; }
export type SSEEvent =
  | { event: "memory_retrieved"; data: { threadId: string; memories: Array<DecisionLog & { similarityScore: number }>; low_memory_grounding: boolean } }
  | { event: "agent_switch"; data: { from: "risk_taker"; to: "pragmatic"; turnCount: number } }
  | { event: "agent_token"; data: { agent: "risk_taker" | "pragmatic"; delta: string; receipts: MemoryReceipt[] } }
  | { event: "comparison_ready"; data: { horizonYears: number; futureSelfSummary: string; matrix: MatrixRow[]; low_memory_grounding: boolean } }
  | { event: "error"; data: { code: string; message: string; recoverable: boolean } }
  | { event: "done"; data: { threadId: string; latencyMs: number; totalTokens: number } };
