import { HexclaveClientApp } from "@hexclave/next";

// Project id is read from HEXCLAVE_PROJECT_ID (or injected by the local dev env).
export const hexclaveClientApp = new HexclaveClientApp({
  tokenStore: "nextjs-cookie",
  urls: {
    default: {
      type: "hosted",
    },
  },
});
