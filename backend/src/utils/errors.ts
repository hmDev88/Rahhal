export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(statusCode: number, message: string, code = 'api_error', details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class GeminiValidationError extends ApiError {
  constructor(message: string, details?: unknown) {
    super(502, message, 'invalid_gemini_output', details);
  }
}
