"use client";

import {
  HexclaveProvider,
  HexclaveTheme,
  useUser,
  useHexclaveApp,
} from "@hexclave/next";
import { hexclaveClientApp } from "@/hexclave/client";
import { AuthCtx } from "@/lib/auth";

function Bridge({ children }: { children: React.ReactNode }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const user = useUser() as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const app = useHexclaveApp() as any;
  return (
    <AuthCtx.Provider
      value={{
        user: user
          ? {
              displayName:
                user.displayName || user.primaryEmail || "Signed in",
              email: user.primaryEmail,
            }
          : null,
        enabled: true,
        signIn: () =>
          app?.redirectToSignIn
            ? app.redirectToSignIn()
            : (window.location.href = "/handler/sign-in"),
        signOut: () =>
          app?.redirectToSignOut
            ? app.redirectToSignOut()
            : user?.signOut?.(),
      }}
    >
      {children}
    </AuthCtx.Provider>
  );
}

export default function HexclaveInner({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!hexclaveClientApp) return <>{children}</>;
  return (
    <HexclaveProvider app={hexclaveClientApp}>
      <HexclaveTheme>
        <Bridge>{children}</Bridge>
      </HexclaveTheme>
    </HexclaveProvider>
  );
}
