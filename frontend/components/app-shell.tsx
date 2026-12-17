"use client";
import type {ReactNode} from "react";
import {usePathname} from "next/navigation";
import {AnimatePresence,motion,useReducedMotion} from "framer-motion";
import {Nav} from "@/components/nav";
import {UnderHood} from "@/components/under-hood";
import {useTwin} from "@/app/providers";
export function AppShell({children}:{children:ReactNode}){
  const {storageAvailable}=useTwin();
  const pathname=usePathname();
  const reduced=useReducedMotion();
  return <div className="app-root">
    <Nav/>
    {!storageAvailable&&<div className="storage-warning">Session storage is unavailable. Custom profile data remains in page memory and will reset on refresh.</div>}
    <main className="main-content"><AnimatePresence mode="wait" initial={false}>
      <motion.div key={pathname} initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={reduced?undefined:{opacity:0,y:-5}} transition={{duration:reduced?0:.22}}>{children}</motion.div>
    </AnimatePresence></main>
    <footer className="footer"><span>© SYNAPSE · PERSONAL COGNITIVE SANDBOX</span><UnderHood/><span className="footer-status"><i/> LOCAL-FIRST DEMO</span></footer>
  </div>;
}
