import { HexclaveServerApp } from "@hexclave/next";
import { hexclaveClientApp } from "./client";

// Construct only when a project id is configured, so the app still builds/runs
// in guest mode until the cloud keys are set (then auth activates automatically).
const projectId =
  process.env.HEXCLAVE_PROJECT_ID ||
  process.env.NEXT_PUBLIC_HEXCLAVE_PROJECT_ID;

export const hexclaveServerApp =
  projectId && hexclaveClientApp
    ? new HexclaveServerApp({ inheritsFrom: hexclaveClientApp })
    : null;
