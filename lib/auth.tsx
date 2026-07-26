"use client";

import dynamic from "next/dynamic";
import { createContext, useContext } from "react";

export interface AuthUser {
  displayName: string;
  email?: string | null;
}

export interface AuthValue {
  user: AuthUser | null;
  enabled: boolean; // true when real Hexclave auth is active
  signIn: () => void;
  signOut: () => void;
}

export const AuthCtx = createContext<AuthValue>({
  user: { displayName: "Guest Designer" },
  enabled: false,
  signIn: () => {},
  signOut: () => {},
});

export const useAuth = () => useContext(AuthCtx);

const HEX_ENABLED = !!process.env.NEXT_PUBLIC_HEXCLAVE_PROJECT_ID;

// Only pull in the Hexclave SDK when explicitly enabled — keeps the demo
// runnable with zero config, and activates real auth once keys are set.
const HexclaveInner = HEX_ENABLED
  ? dynamic(() => import("@/components/auth/HexclaveInner"), { ssr: false })
  : null;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  if (HexclaveInner) {
    return <HexclaveInner>{children}</HexclaveInner>;
  }
  return (
    <AuthCtx.Provider
      value={{
        user: { displayName: "Guest Designer" },
        enabled: false,
        signIn: () =>
          alert(
            "Add NEXT_PUBLIC_HEXCLAVE_PROJECT_ID + NEXT_PUBLIC_HEXCLAVE_PUBLISHABLE_CLIENT_KEY to enable real accounts."
          ),
        signOut: () => {},
      }}
    >
      {children}
    </AuthCtx.Provider>
  );
}
