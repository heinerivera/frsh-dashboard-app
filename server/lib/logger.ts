import pino from "pino";
import { env } from "./env";

// JSON logs in every environment. Pipe through `pino-pretty` at invocation
// time in dev if a prettier format is wanted — we don't take a hard dep.
export const logger = pino({
  level: env.NODE_ENV === "test" ? "silent" : "info",
  base: { service: "frsh-api" },
  timestamp: pino.stdTimeFunctions.isoTime,
});
