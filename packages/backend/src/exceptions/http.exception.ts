/**
 * Base HTTP Exception class
 * All specific HTTP exceptions extend this class
 */
export class HttpException extends Error {
  public readonly statusCode: number;
  public readonly error: string;

  constructor(statusCode: number, error: string, message?: string) {
    super(message || error);
    this.statusCode = statusCode;
    this.error = error;
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 400 Bad Request
 * The server cannot process the request due to client error
 */
export class BadRequestException extends HttpException {
  constructor(message?: string) {
    super(400, 'Bad Request', message);
  }
}

/**
 * 401 Unauthorized
 * Authentication is required and has failed or not been provided
 */
export class UnauthorizedException extends HttpException {
  constructor(message?: string) {
    super(401, 'Unauthorized', message);
  }
}

/**
 * 403 Forbidden
 * The server understood the request but refuses to authorize it
 */
export class ForbiddenException extends HttpException {
  constructor(message?: string) {
    super(403, 'Forbidden', message);
  }
}

/**
 * 404 Not Found
 * The requested resource could not be found
 */
export class NotFoundException extends HttpException {
  constructor(message?: string) {
    super(404, 'Not Found', message);
  }
}

/**
 * 405 Method Not Allowed
 * The request method is not supported for the requested resource
 */
export class MethodNotAllowedException extends HttpException {
  constructor(message?: string) {
    super(405, 'Method Not Allowed', message);
  }
}

/**
 * 409 Conflict
 * The request conflicts with the current state of the resource
 */
export class ConflictException extends HttpException {
  constructor(message?: string) {
    super(409, 'Conflict', message);
  }
}

/**
 * 410 Gone
 * The requested resource is no longer available
 */
export class GoneException extends HttpException {
  constructor(message?: string) {
    super(410, 'Gone', message);
  }
}

/**
 * 422 Unprocessable Entity
 * The request was well-formed but contains semantic errors
 */
export class UnprocessableEntityException extends HttpException {
  constructor(message?: string) {
    super(422, 'Unprocessable Entity', message);
  }
}

/**
 * 429 Too Many Requests
 * The user has sent too many requests in a given amount of time
 */
export class TooManyRequestsException extends HttpException {
  constructor(message?: string) {
    super(429, 'Too Many Requests', message);
  }
}

/**
 * 500 Internal Server Error
 * A generic server error
 */
export class InternalServerException extends HttpException {
  constructor(message?: string) {
    super(500, 'Internal Server Error', message);
  }
}

/**
 * 501 Not Implemented
 * The server does not support the functionality required
 */
export class NotImplementedException extends HttpException {
  constructor(message?: string) {
    super(501, 'Not Implemented', message);
  }
}

/**
 * 502 Bad Gateway
 * The server received an invalid response from an upstream server
 */
export class BadGatewayException extends HttpException {
  constructor(message?: string) {
    super(502, 'Bad Gateway', message);
  }
}

/**
 * 503 Service Unavailable
 * The server is currently unavailable
 */
export class ServiceUnavailableException extends HttpException {
  constructor(message?: string) {
    super(503, 'Service Unavailable', message);
  }
}
