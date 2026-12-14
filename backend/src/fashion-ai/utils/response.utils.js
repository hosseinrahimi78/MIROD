/**
 * Small helpers that keep every JSON response in the same shape.
 */

export function sendSuccess(res, { statusCode = 200, message, data } = {}) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export function sendError(
  res,
  { statusCode = 500, message = 'Internal server error.', code = 'INTERNAL_ERROR', details } = {}
) {
  const body = {
    success: false,
    message,
    code,
  };

  if (details) {
    body.details = details;
  }

  return res.status(statusCode).json(body);
}

export default { sendSuccess, sendError };
