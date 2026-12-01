/**
 * The demo accounts created by server/seed.sql, listed on the login screen.
 * Keep these in step with the seed file.
 */
export const DEMO_PASSWORD = "ngsf2026";

export const demoAccounts = [
  { role: "member", email: "jordan@ngsf.com" },
  { role: "admin", email: "alex@ngsf.com" },
] as const;
