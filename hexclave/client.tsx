import { HexclaveClientApp } from "@hexclave/next";

// Only construct when a project id is present (NEXT_PUBLIC on the client bundle),
// so the app builds/runs in guest mode until the cloud keys are configured.
const projectId =
  process.env.NEXT_PUBLIC_HEXCLAVE_PROJECT_ID ||
  process.env.HEXCLAVE_PROJECT_ID;

export const hexclaveClientApp = projectId
  ? new HexclaveClientApp({
      tokenStore: "nextjs-cookie",
      urls: {
        default: {
          type: "hosted",
        },
      },
    })
  : null;
