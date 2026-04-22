export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

export class BadRequestError extends AppError {
  constructor(message = "Bad Request", details = null) {
    super(message, 400, details);
    this.name = "BadRequestError";
  }
}

export class UpstreamError extends AppError {
  constructor(message = "Upstream service failed", details = null) {
    super(message, 502, details);
    this.name = "UpstreamError";
  }
}
