import type { CalibrationResult, CognitiveProfile, DecisionLog } from "@/types/synapse";
const VALUE_KEYS = ["autonomy","financialSecurity","technicalMastery","careerPrestige","impactScale"] as const;
function inRange(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}
export function isCompleteDecisionLog(log: DecisionLog): boolean {
  return [log.dilemma,log.choice,log.outcome,log.lesson].every((v) => typeof v === "string" && v.trim().length >= 5);
}
export function clampProfile(input: CognitiveProfile): CognitiveProfile {
  const values = Object.fromEntries(VALUE_KEYS.map((key) => {
    const value = Number(input.values?.[key] ?? 0);
    return [key, Math.round(Math.min(10,Math.max(0,Number.isFinite(value)?value:0))*2)/2];
  })) as CognitiveProfile["values"];
  const rawLoss = input.riskTolerance?.lossAversionFactor;
  const loss = inRange(rawLoss,0,1) ? rawLoss : 0.5;
  return {
    ...input, twinId:String(input.twinId || "custom_twin"), profileName:String(input.profileName || "Custom Cognitive Twin"),
    values,
    riskTolerance:{score:Math.round(Math.min(10,Math.max(1,Number(input.riskTolerance?.score ?? 5)))),lossAversionFactor:loss},
    writingSignals:{
      toneTags:(input.writingSignals?.toneTags ?? []).filter(Boolean).slice(0,6),
      avgSentenceComplexity:Math.min(60,Math.max(1,Number(input.writingSignals?.avgSentenceComplexity ?? 1))),
      recurringMotifs:(input.writingSignals?.recurringMotifs ?? []).filter(Boolean).slice(0,8)
    },
    behavioralPatterns:input.behavioralPatterns ?? {decisionSpeed:"deliberate",ambiguityTolerance:"moderate",defaultFallbackUnderStress:"scope-and-test"},
    decisionLogs:Array.isArray(input.decisionLogs)?input.decisionLogs.slice(0,25):[]
  };
}
export function calculateCalibration(profile: CognitiveProfile): CalibrationResult {
  const completeLogs = profile.decisionLogs.filter(isCompleteDecisionLog).length;
  const logScore = Math.min(100,(completeLogs/5)*100);
  const writing = profile.writingSignals;
  const active = writing.toneTags.length >= 1 && writing.recurringMotifs.length >= 1 && writing.avgSentenceComplexity > 0;
  const motifCount = Math.min(writing.recurringMotifs.length,6);
  const toneCount = Math.min(writing.toneTags.length,4);
  const writingScore = active ? Math.min(100,(motifCount/6)*60+(toneCount/4)*40) : 0;
  const calibrated = VALUE_KEYS.every((key)=>inRange(profile.values[key],0,10))
    && Number.isInteger(profile.riskTolerance.score) && profile.riskTolerance.score>=1 && profile.riskTolerance.score<=10;
  const missingLoss = !inRange(profile.riskTolerance.lossAversionFactor,0,1);
  const valuesScore = calibrated ? (missingLoss ? 70 : 100) : 0;
  const calibrationIndex = Math.min(100,Math.round(.4*logScore+.3*writingScore+.3*valuesScore));
  const loss = missingLoss ? .5 : profile.riskTolerance.lossAversionFactor!;
  const meanValues = VALUE_KEYS.reduce((sum,key)=>sum+profile.values[key],0)/VALUE_KEYS.length;
  const zoneScores = {
    prefrontal_risk:Math.round(.6*(profile.riskTolerance.score*10)+.4*((1-loss)*100)),
    temporal_memory:Math.round(.55*logScore+.45*writingScore),
    limbic_values:Math.round(meanValues*10)
  };
  return {calibrationIndex,subScores:{logScore,writingScore,valuesScore},zoneScores,normalizedProfile:clampProfile(profile)};
}
