import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { ApiError } from "../lib/errors";
import { env } from "../lib/env";
import { logger } from "../lib/logger";

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  // If a response was already started (e.g. a handler called res.redirect
  // and then a downstream middleware threw), writing again produces
  // ERR_HTTP_HEADERS_SENT. Log the second-order error and hand the
  // original off to Express's default finalizer, which will just close
  // the socket.
  if (res.headersSent) {
    logger.error(
      { err, path: req.path },
      "error thrown after response headers sent — dropping",
    );
    return next(err);
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: "validation_failed",
      message: "Invalid request",
      issues: err.issues,
    });
    return;
  }

  if (err instanceof ApiError) {
    res.status(err.status).json({
      error: err.name,
      message: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
    return;
  }

  logger.error({ err, path: req.path }, "unhandled error");

  res.status(500).json({
    error: "internal_error",
    message: "Something went wrong.",
    ...(env.NODE_ENV !== "production" && err instanceof Error
      ? { stack: err.stack }
      : {}),
  });
};
