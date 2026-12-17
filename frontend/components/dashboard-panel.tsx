"use client";
import {useEffect,useMemo,useState} from "react";
import {useTwin} from "@/app/providers";
import {calculateCalibration} from "@/lib/calibration";
import type {MatrixRow} from "@/types/synapse";
import {Bar,BarChart,CartesianGrid,Legend,Radar,RadarChart,PolarAngleAxis,PolarGrid,PolarRadiusAxis,ResponsiveContainer,Tooltip,XAxis,YAxis} from "recharts";
import {FileJson,FileText} from "lucide-react";
const DEFAULT_CRITERIA=["Alignment with Core Values","Short-Term Regret Risk","5-Year Upside","Skill Compounding","Cognitive Strain"];
function download(name:string,contents:string,type:string){
  const blob=new Blob([contents],{type});const url=URL.createObjectURL(blob);
  const anchor=document.createElement("a");anchor.href=url;anchor.download=name;anchor.click();URL.revokeObjectURL(url);
}
export function DashboardPanel(){
  const {profile}=useTwin();
  const calibration=calculateCalibration(profile);
  const [savedMatrix,setSavedMatrix]=useState<MatrixRow[]|null>(null);
  const [futureSummary,setFutureSummary]=useState("");
  useEffect(()=>{try{const data=JSON.parse(sessionStorage.getItem("synapse_session_report")||"null");if(data){setSavedMatrix(data.matrix??null);setFutureSummary(data.futureSelfSummary??"");}}catch{}},[]);
  const rows=useMemo<MatrixRow[]>(()=>{
    if(savedMatrix?.length)return savedMatrix;
    const v=profile.values;const risk=profile.riskTolerance.score;const loss=profile.riskTolerance.lossAversionFactor??.5;
    const values=[
      [v.financialSecurity*.55+v.technicalMastery*.3+v.careerPrestige*.15,v.autonomy*.35+v.impactScale*.25+v.technicalMastery*.4],
      [2+risk*.25+loss*3,2+risk*.55+loss*2],
      [4+v.careerPrestige*.3+v.financialSecurity*.2,3+v.impactScale*.35+v.autonomy*.3],
      [4+v.technicalMastery*.45,4+v.technicalMastery*.5+v.autonomy*.1],
      [3+risk*.2+loss*2,3+risk*.3+loss*2.5]
    ];
    return DEFAULT_CRITERIA.map((criterion,index)=>({criterion,optionAScore:Number(Math.min(10,values[index][0]).toFixed(1)),optionBScore:Number(Math.min(10,values[index][1]).toFixed(1)),rationale:"Profile-weighted heuristic; confirm real constraints, probabilities and personal circumstances."}));
  },[profile,savedMatrix]);
  const chartData=rows.map((r)=>({criterion:r.criterion,A:r.optionAScore,B:r.optionBScore}));
  const report={generatedAt:new Date().toISOString(),profileName:profile.profileName,calibration,note:"Heuristic decision-support estimate, not a prediction.",futureSummary,matrix:rows};
  const markdown=`# SYNAPSE Decision Brief\n\nProfile: ${profile.profileName}\n\nCalibration: ${calibration.calibrationIndex}%\n\n${futureSummary}\n\n> Heuristic decision-support estimate, not a prediction.\n\n| Criterion | Option A | Option B | Rationale |\n|---|---:|---:|---|\n${rows.map((r)=>`| ${r.criterion} | ${r.optionAScore} | ${r.optionBScore} | ${r.rationale} |`).join("\n")}\n`;
  return <div className="page-stack">
    <section className="page-heading"><span className="eyebrow">DECISION INTELLIGENCE / 04</span><h1>Decision comparison</h1><p>Translate the debate into a visible trade-off matrix and exportable brief.</p></section>
    <div className="stats-grid"><div className="panel stat-card"><span className="eyebrow">TWIN CALIBRATION</span><strong>{calibration.calibrationIndex}%</strong><small>Current profile calibration index</small></div><div className="panel stat-card"><span className="eyebrow">DECISION LOGS</span><strong>{profile.decisionLogs.length}</strong><small>Sample memories in active twin</small></div><div className="panel stat-card"><span className="eyebrow">RISK TOLERANCE</span><strong>{profile.riskTolerance.score}/10</strong><small>Profile-reported appetite</small></div></div>
    <section className="panel"><div className="panel-heading"><div><span className="eyebrow">MULTI-CRITERIA COMPARISON</span><h2>Option A vs Option B</h2></div><div className="export-actions"><button className="button button-ghost button-small" onClick={()=>download("synapse-decision-brief.md",markdown,"text/markdown")}><FileText size={14}/> Markdown</button><button className="button button-ghost button-small" onClick={()=>download("synapse-decision-brief.json",JSON.stringify(report,null,2),"application/json")}><FileJson size={14}/> JSON</button></div></div>
      <div className="chart-grid"><div className="chart-box"><h3>Decision profile radar</h3><ResponsiveContainer width="100%" height={300}><RadarChart data={chartData}><PolarGrid stroke="#273447"/><PolarAngleAxis dataKey="criterion" tick={{fill:"#9aa9bc",fontSize:10}}/><PolarRadiusAxis domain={[0,10]} tick={{fill:"#637187",fontSize:9}}/><Radar name="Option A" dataKey="A" stroke="#22d3ee" fill="#22d3ee" fillOpacity={.18}/><Radar name="Option B" dataKey="B" stroke="#f59e0b" fill="#f59e0b" fillOpacity={.16}/><Legend/><Tooltip/></RadarChart></ResponsiveContainer></div>
      <div className="chart-box"><h3>Criterion scores</h3><ResponsiveContainer width="100%" height={300}><BarChart data={rows} layout="vertical" margin={{left:16,right:12}}><CartesianGrid stroke="#273447" horizontal={false}/><XAxis type="number" domain={[0,10]} tick={{fill:"#718096",fontSize:10}}/><YAxis type="category" dataKey="criterion" width={125} tick={{fill:"#9aa9bc",fontSize:9}}/><Tooltip/><Legend/><Bar dataKey="optionAScore" name="Option A" fill="#22d3ee" radius={[0,4,4,0]}/><Bar dataKey="optionBScore" name="Option B" fill="#f59e0b" radius={[0,4,4,0]}/></BarChart></ResponsiveContainer></div></div>
      <div className="table-scroll"><table><thead><tr><th>Criterion</th><th>Option A</th><th>Option B</th><th>Interpretation</th></tr></thead><tbody>{rows.map((r)=><tr key={r.criterion}><td>{r.criterion}</td><td>{r.optionAScore.toFixed(1)}</td><td>{r.optionBScore.toFixed(1)}</td><td>{r.rationale}</td></tr>)}</tbody></table></div>
    </section>
    {futureSummary&&<section className="panel"><span className="eyebrow">FUTURE-SELF SCENARIO</span><h2>Looking forward</h2><p>{futureSummary}</p></section>}
    <div className="privacy-note">Scores are profile-weighted heuristics generated by the demo engine; they are not validated probabilities or guaranteed outcomes.</div>
  </div>;
}
