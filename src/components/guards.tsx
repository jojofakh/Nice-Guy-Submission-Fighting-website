import type { ReactNode } from "react";
import type { Profile } from "@/lib/auth";
import { Redirect, usePathname } from "@/lib/router";
import { useData } from "@/lib/store";

/**
 * Access checks for the portals. Signed-out visitors go to the login page
 * (and come back afterwards); members who open an admin page go to their own
 * dashboard. Children receive the signed-in profile.
 */
export function RequireUser({ children }: { children: (profile: Profile) => ReactNode }) {
  const { ready, currentProfile: profile, loadError } = useData();
  const pathname = usePathname();
  // Wait for the account check before deciding, so a refresh does not bounce to the login page.
  if (!ready) {
    return <p className="p-10 text-center font-mono text-xs uppercase tracking-[0.14em] text-ash">Loading…</p>;
  }
  if (loadError && !profile) {
    return <p className="p-10 text-center text-sm text-blood">{loadError}</p>;
  }
  if (!profile) return <Redirect to={`/login?next=${encodeURIComponent(pathname)}`} />;
  return <>{children(profile)}</>;
}

export function RequireAdmin({ children }: { children: (profile: Profile) => ReactNode }) {
  return (
    <RequireUser>
      {(profile) => (profile.role === "admin" ? children(profile) : <Redirect to="/dashboard" />)}
    </RequireUser>
  );
}
