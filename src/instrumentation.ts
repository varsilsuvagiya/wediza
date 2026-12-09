import type { Instrumentation } from "next";

/**
 * Records every uncaught server error (Server Components, Route Handlers, Server Actions, Proxy)
 * in activity_logs, unless withLogging() already recorded it. Awaited, as Next requires.
 */
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  try {
    const { recordRequestError } = await import("@/lib/log/request-error");
    await recordRequestError(err, request, context);
  } catch (e) {
    console.error("[log] onRequestError failed:", e instanceof Error ? e.message : e);
  }
};
