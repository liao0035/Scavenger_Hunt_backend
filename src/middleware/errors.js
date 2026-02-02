const mongoose = require('mongoose');

class ApiError extends Error {
    constructor(message, status) {
        super();
        this.message = message;
        this.status = status
    }
}

/** 404 NOT FOUND error */
class NotFoundError extends ApiError {
    constructor(message = "Not found.") {
        super(message, 404);
    }
}

/** 401 UNAUTHORIZED error */
class UnauthorizedError extends ApiError {
    constructor(message = "Unauthorized") {
      super(message, 401);
    }
  }
  
/** 400 BAD REQUEST error. */
class BadRequestError extends ApiError {
    constructor(message = "Bad Request") {
        super(message, 400);
    }
}
  
/** 403 FORBIDDEN error. */
class ForbiddenError extends ApiError {
    constructor(message = "Forbidden access") {
        super(message, 403);
    }
}

/** For all other errors */
const errorHandler = (error, _req, res, _next) => {
    if (error instanceof ApiError) {
        res.status(error.status).json({
          error: {
            message: error.message,
          },
        });
        return;
      }

    if (error instanceof mongoose.Error.ValidationError) {
        res.status(400).json({
        error: error.message,
    });
        return;
    }

    res.status(500).json({
        error: {
            message: 'Something went wrong',
            status: 500,
        }
    });
}

module.exports = {
    ApiError,
    NotFoundError,
    UnauthorizedError,
    BadRequestError,
    ForbiddenError,
    errorHandler
};