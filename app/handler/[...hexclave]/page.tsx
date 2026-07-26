import { HexclaveHandler } from "@hexclave/next";
import { hexclaveServerApp } from "@/hexclave/server";

export const dynamic = "force-dynamic";

// Serves Hexclave's hosted auth flows at /handler/sign-in, /handler/sign-up, etc.
export default function Handler(props: unknown) {
  if (!hexclaveServerApp) return null; // not configured yet (guest mode)
  return (
    <HexclaveHandler fullPage app={hexclaveServerApp} routeProps={props} />
  );
}
