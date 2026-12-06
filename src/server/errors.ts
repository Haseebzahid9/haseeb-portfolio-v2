import "server-only";

/**
 * Typed errors thrown by services and guards (SYSTEM_ARCHITECTURE section 15). One mapper turns them into the
 * API envelope in src/server/http/envelope.ts. Messages are safe to show: no stack traces, SQL or internal ids.
 */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields?: Record<string, string>,
    readonly details?: unknown,
    readonly headers?: Record<string, string>,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class BadRequestError extends AppError {
  constructor(message = "The request could not be read.") {
    super(400, "BAD_REQUEST", message);
  }
}

export class AuthError extends AppError {
  constructor(message = "Sign in to continue.") {
    super(401, "UNAUTHENTICATED", message);
  }
}

/** Generic on purpose: never says which part of the login failed (FR-054). */
export class InvalidCredentialsError extends AppError {
  constructor() {
    super(401, "INVALID_CREDENTIALS", "Email or password is incorrect");
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "This account does not have access.") {
    super(403, "FORBIDDEN", message);
  }
}

export class OriginMismatchError extends AppError {
  constructor() {
    super(403, "ORIGIN_MISMATCH", "This request did not come from this site.");
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Not found.") {
    super(404, "NOT_FOUND", message);
  }
}

export class ConflictError extends AppError {
  constructor(message = "This item changed since you opened it. Reload to see the latest version.", details?: unknown) {
    super(409, "CONFLICT", message, undefined, details);
  }
}

export class ValidationError extends AppError {
  constructor(fields: Record<string, string>, message = "Some fields need attention.") {
    super(422, "VALIDATION_FAILED", message, fields);
  }
}

export class RateLimitError extends AppError {
  constructor(readonly retryAfterSeconds: number) {
    super(429, "RATE_LIMITED", "Too many attempts. Try again later.", undefined, undefined, {
      "Retry-After": String(Math.max(1, Math.ceil(retryAfterSeconds))),
    });
  }
}

export class ExternalServiceError extends AppError {
  constructor(message = "An external service did not respond.") {
    super(502, "UPSTREAM_ERROR", message);
  }
}

export class PublishBlockedError extends AppError {
  constructor(reasons: { code: string; message: string }[]) {
    super(409, "PUBLISH_BLOCKED", "This project can't be published yet.", undefined, { reasons });
  }
}

export class PayloadTooLargeError extends AppError {
  constructor(message = "This file is too large.") {
    super(413, "PAYLOAD_TOO_LARGE", message);
  }
}

export class UnsupportedMediaError extends AppError {
  constructor(message = "This file type is not allowed.") {
    super(415, "UNSUPPORTED_MEDIA_TYPE", message);
  }
}
