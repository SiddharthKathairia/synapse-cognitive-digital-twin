"use client";
import {useState} from "react";
import {Activity,ArrowRight,GitBranch,LockKeyhole,Network,X} from "lucide-react";
export function UnderHood(){
  const [open,setOpen]=useState(false);
  return <>
    <button className="button button-ghost button-small" onClick={()=>setOpen(true)}><Network size={14}/> Under the hood</button>
    {open&&<div className="drawer-backdrop" onClick={()=>setOpen(false)}><aside className="drawer" onClick={(e)=>e.stopPropagation()}>
      <div className="drawer-head"><div><span className="eyebrow">ENGINEERING TRANSPARENCY</span><h2>Under the hood</h2></div><button className="icon-button" onClick={()=>setOpen(false)} aria-label="Close"><X/></button></div>
      <div className="drawer-section"><h3><GitBranch size={16}/> LangGraph pipeline</h3><div className="pipeline"><span>retrieve_memories</span><ArrowRight/><span>risk_taker_turn</span><ArrowRight/><span>pragmatic_turn</span><ArrowRight/><span>moderator_synthesis</span></div></div>
      <div className="drawer-section"><h3><Activity size={16}/> Retrieval space</h3><p>384-dimensional embeddings · cosine similarity in [0,1] · top-k = 3 · low-grounding threshold = 0.25.</p></div>
      <div className="drawer-section"><h3><LockKeyhole size={16}/> DPDP-minded architecture</h3><p>No login, profile database, analytics SDK, or request-body logging is included. A simulation sends the active profile and dilemma to the configured backend for transient processing. The local demo backend does not persist them. This is an engineering design, not a legal compliance certification.</p></div>
      <div className="drawer-section"><h3><Network size={16}/> Technology</h3><p>Next.js · TypeScript · FastAPI · LangGraph · 384-dim retrieval · SSE · interactive SVG brain · Recharts.</p></div>
      <a className="button button-primary full-width" href="https://github.com/SiddharthKathairia/synapse-cognitive-digital-twin" target="_blank" rel="noreferrer">View GitHub repository <ArrowRight size={15}/></a>
    </aside></div>}
  </>;
}
