"use client";
const PREFIX = "synapse_session_";
const controllers = new Set<AbortController>();
export function registerController(controller: AbortController) {
  controllers.add(controller);
  return () => controllers.delete(controller);
}
export function abortAllStreams() {
  controllers.forEach((controller)=>controller.abort());
  controllers.clear();
}
export function saveSessionValue(key: string, value: unknown): boolean {
  try { window.sessionStorage.setItem(`${PREFIX}${key}`,JSON.stringify(value)); return true; }
  catch { return false; }
}
export function readSessionValue<T>(key: string): T | null {
  try { const raw=window.sessionStorage.getItem(`${PREFIX}${key}`); return raw?JSON.parse(raw) as T:null; }
  catch { return null; }
}
export function purgeSession() {
  abortAllStreams();
  try {
    for(let i=window.sessionStorage.length-1;i>=0;i--){
      const key=window.sessionStorage.key(i);
      if(key?.startsWith(PREFIX)) window.sessionStorage.removeItem(key);
    }
  } catch { /* React state is still reset by the provider. */ }
}
