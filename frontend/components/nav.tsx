"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {motion} from "framer-motion";
import {Activity,BrainCircuit,ChartNoAxesCombined,Github,Home,ShieldCheck} from "lucide-react";
import {useTwin} from "@/app/providers";
const links=[
  {href:"/",label:"Sandbox",icon:Home},
  {href:"/calibration",label:"Calibration",icon:BrainCircuit},
  {href:"/arena",label:"Debate arena",icon:Activity},
  {href:"/dashboard",label:"Decision report",icon:ChartNoAxesCombined}
];
export function Nav(){
  const pathname=usePathname(); const {purgeTwin}=useTwin();
  return <header className="topbar">
    <Link href="/" className="brand"><span className="brand-mark">S</span><span>SYNAPSE<small>COGNITIVE SANDBOX</small></span></Link>
    <nav className="navlinks">{links.map(({href,label,icon:Icon})=><Link key={href} href={href} className={pathname===href?"navlink active":"navlink"}><Icon size={15}/>{label}{pathname===href&&<motion.i layoutId="synapse-active-nav" className="nav-active-indicator" />}</Link>)}</nav>
    <div className="top-actions"><span className="privacy-pill"><ShieldCheck size={14}/> NO PROFILE DATABASE</span><button className="button button-ghost button-small" onClick={()=>{if(confirm("Purge this tab's SYNAPSE session and abort active simulations?"))purgeTwin();}}>Purge Twin</button></div>
  </header>;
}
