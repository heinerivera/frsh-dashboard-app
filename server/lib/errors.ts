export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const notFound = (msg = "Not found") => new ApiError(404, msg);
export const badRequest = (msg: string, details?: unknown) =>
  new ApiError(400, msg, details);
export const serverError = (msg = "Internal server error") =>
  new ApiError(500, msg);
