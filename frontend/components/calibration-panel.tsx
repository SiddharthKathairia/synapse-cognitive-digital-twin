"use client";
import {useMemo,useState} from "react";
import type {BrainRegion} from "@/types/synapse";
import {useTwin} from "@/app/providers";
import {BrainMeter} from "@/components/brain-meter";
import {calculateCalibration} from "@/lib/calibration";
const valueLabels=[
  ["autonomy","Autonomy"],["financialSecurity","Financial security"],["technicalMastery","Technical mastery"],["careerPrestige","Career prestige"],["impactScale","Impact scale"]
] as const;
export function CalibrationPanel(){
  const {profile,setProfile}=useTwin(); const [region,setRegion]=useState<BrainRegion|null>(null);
  const result=useMemo(()=>calculateCalibration(profile),[profile]);
  const updateValue=(key:typeof valueLabels[number][0],value:number)=>setProfile({...profile,values:{...profile.values,[key]:value}});
  return <div className="page-stack">
    <section className="page-heading"><span className="eyebrow">PROFILE INSPECTION / 02</span><h1>Cognitive calibration</h1><p>Inspect and adjust the five dimensions that shape the active sample twin.</p></section>
    <BrainMeter profile={profile} selectedRegion={region} onSelect={setRegion}/>
    <div className="two-column">
      <section className="panel"><div className="panel-heading"><div><span className="eyebrow">CORE VALUES</span><h2>Priority weights</h2></div><strong className="metric">{result.subScores.valuesScore}%</strong></div>
        {valueLabels.map(([key,label])=><label className="slider-row" key={key}><span>{label}<b>{profile.values[key].toFixed(1)}</b></span><input type="range" min="0" max="10" step=".5" value={profile.values[key]} onChange={(e)=>updateValue(key,Number(e.target.value))}/></label>)}
      </section>
      <section className="panel"><div className="panel-heading"><div><span className="eyebrow">RISK MODEL</span><h2>Risk tolerance</h2></div><strong className="metric">{profile.riskTolerance.score}/10</strong></div>
        <label className="slider-row"><span>Risk appetite<b>{profile.riskTolerance.score}</b></span><input type="range" min="1" max="10" step="1" value={profile.riskTolerance.score} onChange={(e)=>setProfile({...profile,riskTolerance:{...profile.riskTolerance,score:Number(e.target.value)}})}/></label>
        <label className="slider-row"><span>Loss aversion<b>{(profile.riskTolerance.lossAversionFactor??.5).toFixed(2)}</b></span><input type="range" min="0" max="1" step=".01" value={profile.riskTolerance.lossAversionFactor??.5} onChange={(e)=>setProfile({...profile,riskTolerance:{...profile.riskTolerance,lossAversionFactor:Number(e.target.value)}})}/></label>
        <div className="mini-stat-grid"><div><b>{result.subScores.logScore}%</b><small>Decision history</small></div><div><b>{result.subScores.writingScore}%</b><small>Writing signals</small></div></div>
      </section>
    </div>
    <section className="panel"><div className="panel-heading"><div><span className="eyebrow">EPISODIC MEMORY</span><h2>Decision log manager</h2></div><span className="muted">{profile.decisionLogs.length} records</span></div>
      {profile.decisionLogs.length===0?<p className="muted">No decision logs loaded. Change to a sample profile to restore fictional memories.</p>:profile.decisionLogs.map((log)=><label className="memory-toggle" key={log.id}><input type="checkbox" checked onChange={(e)=>{if(!e.target.checked)setProfile({...profile,decisionLogs:profile.decisionLogs.filter((x)=>x.id!==log.id)});}}/><span><b>{log.dilemma}</b><small>{log.lesson}</small></span><em>{log.tags.slice(0,2).join(" · ")}</em></label>)}
      <p className="tiny muted">Unchecking a log removes it from the active in-tab profile. Switch sample profiles to restore preset data.</p>
    </section>
    {region&&<section className="panel"><div className="panel-heading"><h2>Selected region: {region.replace(/_/g," ")}</h2><button className="button button-ghost button-small" onClick={()=>setRegion(null)}>Clear</button></div><p className="muted">{region==="prefrontal_risk"?`Risk score ${profile.riskTolerance.score}/10 · loss aversion ${profile.riskTolerance.lossAversionFactor}`:region==="temporal_memory"?`${profile.decisionLogs.length} memories · writing tones: ${profile.writingSignals.toneTags.join(", ")}`:`Values: ${valueLabels.map(([key])=>`${key} ${profile.values[key]}`).join(" · ")}`}</p></section>}
  </div>;
}
