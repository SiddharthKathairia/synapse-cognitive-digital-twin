import type {ReactNode} from "react";
import type {Metadata} from "next";
import "./globals.css";
import {Providers} from "@/app/providers";
import {AppShell} from "@/components/app-shell";
export const metadata:Metadata={title:"SYNAPSE — Cognitive Digital Twin",description:"A privacy-minded personal cognitive sandbox for decision simulation."};
export default function RootLayout({children}:{children:ReactNode}){
  return <html lang="en"><body><Providers><AppShell>{children}</AppShell></Providers></body></html>;
}
