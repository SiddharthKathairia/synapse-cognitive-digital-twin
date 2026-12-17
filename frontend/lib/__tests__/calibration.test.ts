import {describe,expect,it} from "vitest";
import {SAMPLE_PRESETS} from "../../data/presets";
import {calculateCalibration,isCompleteDecisionLog,clampProfile} from "../calibration";

describe("SYNAPSE calibration",()=>{
  it("calculates deterministic builder preset index",()=>{
    expect(calculateCalibration(SAMPLE_PRESETS[0]).calibrationIndex).toBe(56);
  });
  it("gives research pragmatist five complete logs",()=>{
    const result=calculateCalibration(SAMPLE_PRESETS[1]);
    expect(result.subScores.logScore).toBe(100);
    expect(SAMPLE_PRESETS[1].decisionLogs.every(isCompleteDecisionLog)).toBe(true);
  });
  it("rejects incomplete decision logs",()=>{
    expect(isCompleteDecisionLog({id:"x",dilemma:"tiny",choice:"no",outcome:"bad",lesson:"short",tags:[]})).toBe(false);
  });
  it("clamps value weights and risk score to supported boundaries",()=>{
    const original=SAMPLE_PRESETS[0];
    const clamped=clampProfile({...original,values:{...original.values,autonomy:99},riskTolerance:{...original.riskTolerance,score:99}});
    expect(clamped.values.autonomy).toBe(10);
    expect(clamped.riskTolerance.score).toBe(10);
  });
  it("applies loss-aversion missing penalty",()=>{
    const profile={...SAMPLE_PRESETS[0],riskTolerance:{score:8,lossAversionFactor:undefined}};
    expect(calculateCalibration(profile).subScores.valuesScore).toBe(70);
  });
});
