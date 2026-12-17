"use client";
import {useEffect,useMemo,useState} from "react";
import {useTwin} from "@/app/providers";
import {streamDebate} from "@/lib/api";
import {abortAllStreams} from "@/lib/session";
import type {BrainRegion,MatrixRow,MemoryReceipt,SSEEvent,SimulationRequest} from "@/types/synapse";
import {BrainMeter} from "@/components/brain-meter";
import {useRouter} from "next/navigation";
import {ArrowRight,RefreshCw,ShieldCheck,Zap} from "lucide-react";

interface DebateInput { dilemma:string; optionA:string; optionB:string; horizonYears:1|3|5; }
const DEFAULT_INPUT:DebateInput={
  dilemma:"Should I accept a software internship or spend six months building my startup?",
  optionA:"Accept the software internship",optionB:"Build the startup for six months",horizonYears:5
};
export function ArenaPanel(){
  const {profile}=useTwin(); const router=useRouter();
  const [input,setInput]=useState<DebateInput>(DEFAULT_INPUT);
  const [autoRun,setAutoRun]=useState(false);
  const [riskText,setRiskText]=useState(""); const [pragmaticText,setPragmaticText]=useState("");
  const [riskReceipts,setRiskReceipts]=useState<MemoryReceipt[]>([]); const [pragmaticReceipts,setPragmaticReceipts]=useState<MemoryReceipt[]>([]);
  const [matrix,setMatrix]=useState<MatrixRow[]>([]); const [futureSummary,setFutureSummary]=useState("");
  const [selectedRegion,setSelectedRegion]=useState<BrainRegion|null>(null); const [selectedLogId,setSelectedLogId]=useState<string|null>(null);
  const [loading,setLoading]=useState(false); const [error,setError]=useState("");
  const [lowGrounding,setLowGrounding]=useState(false); const [threadId,setThreadId]=useState(""); const [latency,setLatency]=useState<number|null>(null);

  useEffect(()=>{
    try{
      const raw=sessionStorage.getItem("synapse_session_dilemma");
      if(raw){const saved=JSON.parse(raw);setInput({...DEFAULT_INPUT,...saved});if(saved.autoRun){setAutoRun(true);sessionStorage.setItem("synapse_session_dilemma",JSON.stringify({...saved,autoRun:false}));}}
    }catch{}
  },[]);

  async function run(){
    setRiskText("");setPragmaticText("");setRiskReceipts([]);setPragmaticReceipts([]);
    setMatrix([]);setFutureSummary("");setError("");setLoading(true);setLatency(null);setSelectedRegion(null);setSelectedLogId(null);
    const controller=new AbortController();
    const request:SimulationRequest={...input,profile};
    try{
      await streamDebate(request,(event:SSEEvent)=>{
        if(event.event==="memory_retrieved"){
          setThreadId(event.data.threadId);setLowGrounding(event.data.low_memory_grounding);
        }else if(event.event==="agent_token"){
          if(event.data.agent==="risk_taker"){setRiskText((old)=>old+event.data.delta);if(event.data.receipts.length)setRiskReceipts(event.data.receipts);}
          else{setPragmaticText((old)=>old+event.data.delta);if(event.data.receipts.length)setPragmaticReceipts(event.data.receipts);}
        }else if(event.event==="comparison_ready"){
          setMatrix(event.data.matrix);setFutureSummary(event.data.futureSelfSummary);setLowGrounding(event.data.low_memory_grounding);
          try{sessionStorage.setItem("synapse_session_report",JSON.stringify({matrix:event.data.matrix,futureSelfSummary:event.data.futureSelfSummary,input}));}catch{}
        }else if(event.event==="error"){setError(event.data.message);}
        else if(event.event==="done"){setLatency(event.data.latencyMs);}
      },controller.signal);
    }catch(e){if(e instanceof Error&&e.name!=="AbortError")setError(e.message);}
    finally{setLoading(false);}
  }

  useEffect(()=>{if(autoRun){setAutoRun(false);void run();}},[autoRun]);

  const filteredRisk=useMemo(()=>selectedRegion?riskReceipts.filter((r)=>r.brainRegion===selectedRegion):riskReceipts,[riskReceipts,selectedRegion]);
  const filteredPragmatic=useMemo(()=>selectedRegion?pragmaticReceipts.filter((r)=>r.brainRegion===selectedRegion):pragmaticReceipts,[pragmaticReceipts,selectedRegion]);

  return <div className="page-stack">
    <section className="page-heading"><span className="eyebrow">MULTI-AGENT ORCHESTRATION / 03</span><h1>The debate arena</h1><p>Two constrained perspectives debate the same dilemma against one active cognitive profile.</p></section>
    <section className="panel arena-question"><div><span className="eyebrow">ACTIVE DILEMMA</span><h2>{input.dilemma}</h2><p className="muted">A · {input.optionA}<br/>B · {input.optionB}</p></div><button className="button button-primary" onClick={run} disabled={loading}><RefreshCw size={15} className={loading?"spin":""}/>{loading?"Debating…":"Run / rerun debate"}</button></section>
    {error&&<div className="error-banner">{error}</div>}
    <div className="agent-grid">
      <section className="agent-card risk-card"><div className="agent-heading"><span className="agent-icon cyan"><Zap/></span><div><span className="eyebrow cyan-text">AGENT A / CYAN</span><h2>Risk-Taker Self</h2><small>Asymmetric upside · autonomy · opportunity</small></div></div><p className="agent-body">{riskText||(loading?"Preparing an upside-focused argument…":"Run the debate to hear this perspective.")}</p><div className="receipt-list">{filteredRisk.map((r)=><button key={r.receiptId} className="receipt" title={r.excerpt} onClick={()=>{setSelectedRegion(r.brainRegion);setSelectedLogId(r.logId);}}><span>{r.title}</span><b>{r.similarityScore.toFixed(2)}</b></button>)}</div></section>
      <section className="agent-card pragmatic-card"><div className="agent-heading"><span className="agent-icon amber"><ShieldCheck/></span><div><span className="eyebrow amber-text">AGENT B / AMBER</span><h2>Pragmatic Self</h2><small>Downside protection · runway · sustainability</small></div></div><p className="agent-body">{pragmaticText||(loading?"Preparing a downside-aware argument…":"Run the debate to hear this perspective.")}</p><div className="receipt-list">{filteredPragmatic.map((r)=><button key={r.receiptId} className="receipt" title={r.excerpt} onClick={()=>{setSelectedRegion(r.brainRegion);setSelectedLogId(r.logId);}}><span>{r.title}</span><b>{r.similarityScore.toFixed(2)}</b></button>)}</div></section>
    </div>
    {selectedLogId&&<section className="panel selected-memory"><div className="panel-heading"><div><span className="eyebrow">MEMORY RECEIPT / SOURCE TRACE</span><h2>Selected decision record</h2></div><button className="button button-ghost button-small" onClick={()=>setSelectedLogId(null)}>Clear selection</button></div><p className="muted tiny">Log ID: {selectedLogId} · highlighted region: {selectedRegion}</p>{[...riskReceipts,...pragmaticReceipts].filter((r)=>r.logId===selectedLogId).slice(0,1).map((r)=><div key={r.receiptId}><b>{r.title}</b><p>{r.excerpt}</p><small className="muted">Similarity: {r.similarityScore.toFixed(3)}</small></div>)}</section>}
    <BrainMeter profile={profile} selectedRegion={selectedRegion} onSelect={(region)=>{setSelectedRegion(region);setSelectedLogId(null);}}/>
    {lowGrounding&&<div className="warning-banner">Low memory grounding: no past decision exceeded the similarity threshold. Arguments are profile-based and do not invent a matching memory.</div>}
    {futureSummary&&<section className="panel"><span className="eyebrow">MODERATOR / {input.horizonYears}-YEAR LENS</span><h2>Future-self projection</h2><p>{futureSummary}</p><p className="muted tiny">Scenario-based reflection, not a prediction.</p></section>}
    {matrix.length>0&&<section className="panel"><div className="panel-heading"><div><span className="eyebrow">SYNTHESIS</span><h2>Decision comparison</h2></div><button className="button button-ghost button-small" onClick={()=>router.push("/dashboard")}>Open dashboard <ArrowRight size={14}/></button></div>
      <div className="table-scroll"><table><thead><tr><th>Criterion</th><th>Option A</th><th>Option B</th><th>Rationale</th></tr></thead><tbody>{matrix.map((row)=><tr key={row.criterion}><td>{row.criterion}</td><td>{row.optionAScore.toFixed(1)}</td><td>{row.optionBScore.toFixed(1)}</td><td>{row.rationale}</td></tr>)}</tbody></table></div>
    </section>}
    {latency!==null&&<p className="muted tiny">Thread {threadId} · completed in {latency} ms · default deterministic graph</p>}
  </div>;
}
