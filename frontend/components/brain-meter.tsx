"use client";
import type {BrainRegion,CognitiveProfile} from "@/types/synapse";
import {calculateCalibration} from "@/lib/calibration";
const regions:Array<{id:BrainRegion;label:string;caption:string;color:string}>=[
  {id:"prefrontal_risk",label:"PREFRONTAL",caption:"Risk & strategic trade-offs",color:"#22d3ee"},
  {id:"temporal_memory",label:"TEMPORAL",caption:"Writing & decision memory",color:"#a78bfa"},
  {id:"limbic_values",label:"LIMBIC CORE",caption:"Values & behavior",color:"#f59e0b"}
];
export function BrainMeter({profile,selectedRegion,onSelect}:{profile:CognitiveProfile;selectedRegion?:BrainRegion|null;onSelect?:(region:BrainRegion)=>void}){
  const result=calculateCalibration(profile);
  return <section className="panel brain-panel">
    <div className="panel-heading"><div><span className="eyebrow">LIVE COGNITIVE MODEL</span><h2>Brain knowledge meter</h2></div><span className="live-dot">LIVE CALIBRATION</span></div>
    <div className="brain-layout">
      <div className="brain-visual-wrap">
        <svg viewBox="0 0 360 270" className="brain-svg" role="img" aria-label="Interactive stylized brain with selectable cognitive regions">
          <defs><radialGradient id="brainGlow"><stop stopColor="#233b56"/><stop offset="1" stopColor="#0a101a"/></radialGradient><filter id="brainBlur"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
          <path d="M181 34 C149 12 109 28 99 64 C61 67 49 109 70 135 C44 166 68 210 100 213 C105 247 147 256 179 235 C211 256 253 247 258 213 C292 210 316 166 290 135 C311 109 299 67 261 64 C251 28 211 12 181 34Z" fill="url(#brainGlow)" stroke="#40526a" strokeWidth="2"/>
          <path d="M180 37 C176 82 184 113 179 151 C174 184 181 211 180 237" stroke="#5f6e86" strokeWidth="2" fill="none" strokeDasharray="3 5"/>
          <g fill="none" stroke="#7b8ba6" strokeWidth="2" opacity=".65"><path d="M106 69 Q130 53 148 75 T176 91 M78 124 Q112 100 144 123 T177 142 M92 184 Q120 164 151 183 T177 207"/><path d="M254 69 Q230 53 212 75 T184 91 M282 124 Q248 100 216 123 T183 142 M268 184 Q240 164 209 183 T183 207"/></g>
          <g filter="url(#brainBlur)">
            <path d="M105 65 Q135 38 174 70 L174 133 Q130 148 83 126 Q71 91 105 65Z" fill="#22d3ee" opacity={.1+result.zoneScores.prefrontal_risk/330}/>
            <path d="M255 65 Q225 38 186 70 L186 133 Q230 148 277 126 Q289 91 255 65Z" fill="#a78bfa" opacity={.1+result.zoneScores.temporal_memory/330}/>
            <path d="M91 151 Q134 134 174 157 L174 222 Q129 248 100 208 Q80 184 91 151Z" fill="#f59e0b" opacity={.1+result.zoneScores.limbic_values/330}/>
            <path d="M269 151 Q226 134 186 157 L186 222 Q231 248 260 208 Q280 184 269 151Z" fill="#f59e0b" opacity={.1+result.zoneScores.limbic_values/330}/>
          </g>
          {regions.map((region,index)=><g key={region.id} className="brain-hotspot" role="button" tabIndex={0} aria-label={`${region.label} region ${result.zoneScores[region.id]} percent`} onClick={()=>onSelect?.(region.id)} onKeyDown={(e)=>{if(e.key==="Enter"||e.key===" ")onSelect?.(region.id);}}>
            <circle cx={index===1?278:index===0?79:82} cy={42+index*76} r={selectedRegion===region.id?9:6} fill={region.color} stroke={selectedRegion===region.id?"#fff":"none"} strokeWidth="2"/>
          </g>)}
        </svg>
        <div className="brain-index"><strong>{result.calibrationIndex}%</strong><span>TWIN CALIBRATION INDEX</span></div>
      </div>
      <div className="zone-list">{regions.map((region)=><button key={region.id} className={`zone-row ${selectedRegion===region.id?"selected":""}`} onClick={()=>onSelect?.(region.id)}>
        <span className="zone-dot" style={{background:region.color}}/><span className="zone-copy"><b>{region.label}</b><small>{region.caption}</small><i><em style={{width:`${result.zoneScores[region.id]}%`,background:region.color}}/></i></span><strong>{result.zoneScores[region.id]}%</strong>
      </button>)}<p className="muted tiny">Choose a region to inspect the traits and memories mapped to it.</p></div>
    </div>
  </section>;
}
