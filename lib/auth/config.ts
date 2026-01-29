export const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME ?? "auth_token";
export const AUTH_COOKIE_MAX_AGE = Number(
  process.env.AUTH_COOKIE_MAX_AGE ?? String(60 * 60 * 24 * 7),
);

export const getAuthSecret = () =>
  process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? "dev-secret";
