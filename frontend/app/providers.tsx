"use client";
import type { ReactNode } from "react";
import { createContext,useCallback,useContext,useEffect,useMemo,useState } from "react";
import type { CognitiveProfile } from "@/types/synapse";
import { DEFAULT_PRESET_ID,getPreset } from "@/data/presets";
import { purgeSession,readSessionValue,saveSessionValue } from "@/lib/session";
interface TwinContextValue {
  profile:CognitiveProfile; setProfile:(profile:CognitiveProfile)=>void;
  purgeTwin:()=>void; storageAvailable:boolean;
}
const TwinContext=createContext<TwinContextValue|null>(null);
export function Providers({children}:{children:ReactNode}) {
  const [profile,setProfileState]=useState<CognitiveProfile>(()=>getPreset(DEFAULT_PRESET_ID));
  const [storageAvailable,setStorageAvailable]=useState(true);
  useEffect(()=>{
    const saved=readSessionValue<CognitiveProfile>("profile"); if(saved) setProfileState(saved);
    try { const key="__synapse_test__"; window.sessionStorage.setItem(key,"1"); window.sessionStorage.removeItem(key); setStorageAvailable(true); }
    catch { setStorageAvailable(false); }
  },[]);
  const setProfile=useCallback((next:CognitiveProfile)=>{
    setProfileState(next); if(!saveSessionValue("profile",next)) setStorageAvailable(false);
  },[]);
  const purgeTwin=useCallback(()=>{
    purgeSession(); setProfileState(getPreset(DEFAULT_PRESET_ID)); setStorageAvailable(true);
  },[]);
  const value=useMemo(()=>({profile,setProfile,purgeTwin,storageAvailable}),[profile,setProfile,purgeTwin,storageAvailable]);
  return <TwinContext.Provider value={value}>{children}</TwinContext.Provider>;
}
export function useTwin() {
  const context=useContext(TwinContext);
  if(!context) throw new Error("useTwin must be used within Providers");
  return context;
}
