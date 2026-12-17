"use client";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {ArrowRight,BrainCircuit,Play,ShieldCheck,Sparkles} from "lucide-react";
import {useTwin} from "@/app/providers";
import {SAMPLE_PRESETS} from "@/data/presets";
import {BrainMeter} from "@/components/brain-meter";
import {calculateCalibration} from "@/lib/calibration";
import {motion} from "framer-motion";
import {useState} from "react";

export function HomePanel(){
  const {profile,setProfile}=useTwin(); const router=useRouter();
  const [dilemma,setDilemma]=useState("Should I accept a software internship or spend six months building my startup?");
  const [optionA,setOptionA]=useState("Accept the software internship");
  const [optionB,setOptionB]=useState("Build the startup for six months");
  const calibration=calculateCalibration(profile);
  function startDemo(){
    if(dilemma.trim().length<8)return;
    try{sessionStorage.setItem("synapse_session_dilemma",JSON.stringify({dilemma,optionA,optionB,horizonYears:5,autoRun:true}));}catch{}
    router.push("/arena");
  }
  return <div className="page-stack">
    <section className="hero-grid">
      <motion.div className="hero-copy" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:.45}}>
        <div className="eyebrow"><span className="eyebrow-line"/> PERSONAL COGNITIVE SANDBOX · v4.0</div>
        <h1>Meet the mind<br/><span>behind your choices.</span></h1>
        <p className="hero-lede">A decision simulator grounded in values, behavioral signals and past experiences — not generic advice.</p>
        <div className="hero-badges"><span><ShieldCheck size={14}/> No account required</span><span><Sparkles size={14}/> Memory-grounded reasoning</span></div>
        <div className="hero-actions"><button className="button button-primary button-large" onClick={startDemo}><Play size={15} fill="currentColor"/> Run sample debate <ArrowRight size={16}/></button><Link className="button button-ghost button-large" href="/calibration">Inspect cognitive twin</Link></div>
      </motion.div>
      <div className="hero-visual"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-orb"><BrainCircuit size={90} strokeWidth={1}/><span className="orb-caption">COGNITIVE<br/>SIGNAL</span></div><div className="floating-chip chip-a">01 / MEMORY</div><div className="floating-chip chip-b">02 / VALUES</div><div className="floating-chip chip-c">03 / RISK</div></div>
    </section>
    <div className="content-grid">
      <section className="panel"><div className="panel-heading"><div><span className="eyebrow">ACTIVE COGNITIVE TWIN</span><h2>{profile.profileName}</h2></div><span className="calibration-chip">{calibration.calibrationIndex}% calibrated</span></div>
        <label className="field-label" htmlFor="preset">Sample profile</label><select id="preset" className="full-select" value={profile.twinId} onChange={(e)=>setProfile(SAMPLE_PRESETS.find((p)=>p.twinId===e.target.value)??SAMPLE_PRESETS[0])}>{SAMPLE_PRESETS.map((p)=><option key={p.twinId} value={p.twinId}>{p.profileName}</option>)}</select>
        <BrainMeter profile={profile}/>
      </section>
      <section className="panel dilemma-panel"><div className="panel-heading"><div><span className="eyebrow">DECISION LAB / 01</span><h2>Set up a dilemma</h2></div><span className="step-index">01</span></div>
        <label className="field-label" htmlFor="dilemma">What decision are you facing?</label><textarea id="dilemma" value={dilemma} onChange={(e)=>setDilemma(e.target.value)} rows={4}/>
        <label className="field-label" htmlFor="optionA">Option A</label><input id="optionA" value={optionA} onChange={(e)=>setOptionA(e.target.value)}/>
        <label className="field-label" htmlFor="optionB">Option B</label><input id="optionB" value={optionB} onChange={(e)=>setOptionB(e.target.value)}/>
        <div className="privacy-note"><ShieldCheck size={16}/><span>Running a debate sends the active profile and dilemma to the configured backend for transient processing. No request-body logging or database storage is enabled in this demo.</span></div>
        <button className="button button-primary full-width" disabled={dilemma.trim().length<8} onClick={startDemo}>Run personalized debate <ArrowRight size={16}/></button>
      </section>
    </div>
    <section className="feature-strip"><div><span>01</span><b>PERSONAL MEMORY</b><small>Retrieve prior decisions</small></div><div><span>02</span><b>DUAL PERSPECTIVE</b><small>Risk vs. pragmatism</small></div><div><span>03</span><b>FUTURE LENS</b><small>Compare possible trade-offs</small></div><div><span>04</span><b>VISIBLE REASONING</b><small>Trace receipts to source logs</small></div></section>
  </div>;
}
