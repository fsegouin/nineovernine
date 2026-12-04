// No trailing slash: callers append paths that start with "/".
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://nineovernine.com").replace(/\/+$/, "");
