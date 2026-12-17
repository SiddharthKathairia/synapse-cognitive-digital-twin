import type { CalibrationResult, CognitiveProfile, SSEEvent, SimulationRequest } from "@/types/synapse";
import { registerController } from "@/lib/session";
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";
async function errorMessage(response: Response) {
  try { const body=await response.json(); return body.detail || body.message || `Request failed (${response.status})`; }
  catch { return `Request failed (${response.status})`; }
}
export async function calibrateProfile(profile: CognitiveProfile): Promise<CalibrationResult> {
  const response=await fetch(`${API_BASE}/api/profile/calibrate`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(profile)});
  if(!response.ok) throw new Error(await errorMessage(response));
  return response.json();
}
export async function streamDebate(request: SimulationRequest,onEvent:(event:SSEEvent)=>void,signal?:AbortSignal):Promise<void> {
  const controller=new AbortController();
  const unregister=registerController(controller);
  const abort=()=>controller.abort();
  if(signal?.aborted) controller.abort();
  signal?.addEventListener("abort",abort,{once:true});
  try {
    const response=await fetch(`${API_BASE}/api/debate/stream`,{
      method:"POST",headers:{"Content-Type":"application/json","Accept":"text/event-stream"},
      body:JSON.stringify(request),signal:controller.signal
    });
    if(!response.ok) throw new Error(await errorMessage(response));
    if(!response.body) throw new Error("Streaming is not available in this browser.");
    const reader=response.body.getReader(); const decoder=new TextDecoder(); let buffer="";
    while(true){
      const {value,done}=await reader.read(); if(done) break;
      buffer+=decoder.decode(value,{stream:true});
      const frames=buffer.split("\n\n"); buffer=frames.pop() ?? "";
      for(const frame of frames){
        const eventLine=frame.split("\n").find((line)=>line.startsWith("event:"));
        const dataLine=frame.split("\n").find((line)=>line.startsWith("data:"));
        if(!eventLine || !dataLine) continue;
        onEvent({event:eventLine.slice(6).trim(),data:JSON.parse(dataLine.slice(5).trim())} as SSEEvent);
      }
    }
  } finally { unregister(); signal?.removeEventListener("abort",abort); }
}
