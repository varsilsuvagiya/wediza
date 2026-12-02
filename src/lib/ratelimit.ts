import "server-only";

/** Server-code entry point. The proxy imports ratelimit-core directly (server-only breaks there). */
export * from "./ratelimit-core";
